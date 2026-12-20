from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.movie import Movie
from app.models.rating import Rating
from app.services.tmdb_service import get_movie_details

# Convert SQLAlchemy Movie object into a Python dictionary
def _movie_to_dict(movie:Movie):
    # Get movie information from PostgreSQL
    movie_data={
        "movieId":movie.movie_id,
        "title":movie.title,
        "genres":movie.genres,
        
        "tmdb_id": movie.tmdb_id,
        "poster_url": movie.poster_url,
        "overview": movie.overview,
        "rating": movie.rating,
        "release_date": movie.release_date
    }
    
    if (
    not movie.poster_url
    or not movie.overview
    or movie.rating is None
    or not movie.release_date
    ):
        details = get_movie_details(movie.title)

        if details:
            movie_data.update({
                key: value
                for key, value in details.items()
                if value is not None
            })
        
    return movie_data

#Get all movies
def get_all_movies(db:Session,limit:int=20,skip:int=0,search:str|None=None,genre:str|None=None):
        
    query=db.query(Movie)
    
    #Search movie by title
    if search:query=query.filter(Movie.title.ilike(f"%{search}%"))
    
    #Filter movie by genre
    if genre:query=query.filter(Movie.genres.ilike(f"%{genre}%"))
        
    # Count matching movies before pagination.
    total_count=query.with_entities(func.count(Movie.movie_id)).scalar()
    
    # Apply sorting, skipping, and limiting
    movies=(query.order_by(Movie.movie_id).offset(skip).limit(limit).all())
    movie_data = [_movie_to_dict(movie) for movie in movies ]
        
    return {
        "count": total_count,
        "movies": movie_data
    }

#Get movie by id
def get_movie_by_id(db:Session,movie_id:int):
    
    movie=(db.query(Movie).filter(Movie.movie_id==movie_id).first())
    if movie is None: return None
    return _movie_to_dict(movie)

#get popular movies based on weighted user ratings
def get_popular_movies(db:Session,limit:int=20,skip:int=0):
    #calculate abg rating across all movies
    global_average=db.query(func.avg(Rating.rating)).scalar() or 0
    
    #min rating count required to give a movie more credibility
    min_votes=50
    
    #agg rating stats for each movie
    rating_stats=(
        db.query(
            Rating.movie_id.label("movie_id"),
            func.count(Rating.rating_id).label("rating_count"),
            func.avg(Rating.rating).label("average_rating")
        )
        .group_by(Rating.movie_id)
        .subquery()
    )
    
    # Calculate weighted popularity score
    popularity_score=(
        (
            rating_stats.c.rating_count
            / (rating_stats.c.rating_count+min_votes)
        )*rating_stats.c.average_rating
         +
        (
            min_votes
            / (rating_stats.c.rating_count + min_votes)
        ) * global_average
    )
    
    # Join movies with their rating statistics
    query = (
        db.query(Movie)
        .join(rating_stats, Movie.movie_id == rating_stats.c.movie_id)
        .order_by(
            popularity_score.desc(),
            rating_stats.c.rating_count.desc()
        )
    )

    # Count total popular movies
    total_count = query.count()

    # Apply pagination
    movies = query.offset(skip).limit(limit).all()

    # Convert movies to response dictionaries
    movie_data = [_movie_to_dict(movie) for movie in movies]

    return {
        "count": total_count,
        "movies": movie_data
    }