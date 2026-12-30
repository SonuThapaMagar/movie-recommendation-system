from concurrent.futures import ThreadPoolExecutor
from threading import Lock

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import linear_kernel
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.movie import Movie
from app.models.movie_tag import MovieTag
from app.models.rating import Rating
from app.services.movie_service import get_movie_details
from app.recommender.recommendation import (recommend_movies_from_ratings)
from app.services.tmdb_service import get_movie_details

# Built on the first request, then reused
_tfidf_cache = None
_tfidf_lock = Lock()

def prepare_movie_data(db:Session):
    movie_tags = {}
    for tag in db.query(MovieTag).all():
        movie_tags.setdefault(tag.movie_id, []).append(tag.tag)

    movie_data = []
    for movie in db.query(Movie).all():
        genres = (movie.genres or "").replace("|", " ")
        tags_text = " ".join(movie_tags.get(movie.movie_id, []))
        movie_data.append({
            "movie_id": movie.movie_id,
            "combined_features": f"{genres} {tags_text}".strip(),
        })

    return pd.DataFrame(movie_data)

#TF-IDF Vectorization of movie genres and tags
def create_tfidf_matrix(df):
    tfidf=TfidfVectorizer(stop_words="english") #stop words "the", "is", and "and" is removed
    
    # Convert movie text features into numerical vectors
    tfidf_matrix=tfidf.fit_transform(df["combined_features"])
    return tfidf,tfidf_matrix

def _get_tfidf_data(db: Session):
    global _tfidf_cache

    # The lock stops simultaneous requests from building it twice
    with _tfidf_lock:
        if _tfidf_cache is None:
            df = prepare_movie_data(db)
            if df.empty:
                return None
            _, matrix = create_tfidf_matrix(df)
            _tfidf_cache = (df["movie_id"].tolist(), matrix)

    return _tfidf_cache

def _fill_missing_details(movies):
    """Fetch missing TMDB details in parallel. The caller commits."""
    missing = [
        m for m in movies
        if not m.poster_url or not m.overview
        or m.rating is None or not m.release_date
    ]
    if not missing:
        return

    titles = [m.title for m in missing]
    with ThreadPoolExecutor(max_workers=5) as pool:
        all_details = list(pool.map(get_movie_details, titles))

    for movie, details in zip(missing, all_details):
        if not details:
            continue
        for field in ("tmdb_id", "poster_url", "overview", "rating", "release_date"):
            value = details.get(field)
            if value is not None:
                setattr(movie, field, str(value) if field == "rating" else value)


def _to_result(movie: Movie, **extra):
    return {
        "movie_id": movie.movie_id,
        "title": movie.title,
        "genres": movie.genres or "",
        "poster_url": movie.poster_url,
        "overview": movie.overview,
        "rating": movie.rating,
        "release_date": movie.release_date,
        **extra,
    }


#find movie similar to selected movie
def get_movie_recommendations(db: Session, movie_id: int, top_n: int = 10):
    data = _get_tfidf_data(db)
    if data is None:
        return []

    movie_ids, matrix = data
    if movie_id not in movie_ids:
        return None

    index = movie_ids.index(movie_id)
    scores = linear_kernel(matrix[index], matrix).flatten()

    top = [i for i in scores.argsort()[::-1] if i != index][:top_n]
    score_by_id = {movie_ids[i]: float(scores[i]) for i in top}

    found = db.query(Movie).filter(Movie.movie_id.in_(list(score_by_id))).all()
    movies_by_id = {m.movie_id: m for m in found}
    movies = [movies_by_id[i] for i in score_by_id if i in movies_by_id]

    _fill_missing_details(movies)
    results = [
        _to_result(m, similarity_score=round(score_by_id[m.movie_id], 4))
        for m in movies
    ]
    db.commit()
    return results

def get_recommendation_for_user(db: Session, user_id: int, top_n: int = 10):
    ratings = db.query(Rating).filter(Rating.user_id == user_id).all()
    user_ratings = {r.movie_id: r.rating for r in ratings}

    if not user_ratings:
        popular = (
            db.query(Movie, func.avg(Rating.rating))
            .join(Rating, Movie.movie_id == Rating.movie_id)
            .group_by(Movie.movie_id)
            .having(func.count(Rating.rating) >= 5)
            .order_by(
                func.count(Rating.rating).desc(),
                func.avg(Rating.rating).desc(),
            )
            .limit(top_n)
            .all()
        )
        recommendation_type = "popular"
        scored = [(movie, average) for movie, average in popular]
    else:
        predictions = recommend_movies_from_ratings(
            user_ratings=user_ratings, top_n=top_n
        )
        ids = [movie_id for movie_id, _ in predictions]
        found = db.query(Movie).filter(Movie.movie_id.in_(ids)).all()
        movies_by_id = {m.movie_id: m for m in found}
        recommendation_type = "personalized"
        scored = [
            (movies_by_id[i], rating)
            for i, rating in predictions
            if i in movies_by_id
        ]

    _fill_missing_details([movie for movie, _ in scored])
    results = [
        _to_result(movie, predicted_rating=round(float(score), 2))
        for movie, score in scored
    ]
    db.commit()

    return {
        "recommendation_type": recommendation_type,
        "recommendations": results,
    }