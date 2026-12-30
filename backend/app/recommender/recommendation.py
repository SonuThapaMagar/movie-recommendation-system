import pickle
from pathlib import Path

BASE_DIR=Path(__file__).resolve().parents[2]
DATA_PATH=BASE_DIR/"data"/"recommendation"/"recommendation_data_optimized.pkl"

with open(DATA_PATH,"rb")as file:
    top_similar_movies = pickle.load(file)["top_similar_movies"]

def recommend_movies_from_ratings(user_ratings, top_n=10):
    totals = {}

    for movie_id, rating in user_ratings.items():
        if rating < 4:  # only learn from movies the user liked
            continue

        for similar_id, similarity in top_similar_movies.get(movie_id, []):
            if similar_id in user_ratings or similarity <= 0:
                continue

            total = totals.setdefault(similar_id, [0, 0])
            total[0] += similarity * rating
            total[1] += similarity

    predicted = {
        movie_id: weighted / weight
        for movie_id, (weighted, weight) in totals.items()
    }

    return sorted(predicted.items(), key=lambda x: x[1], reverse=True)[:top_n]

    liked_movies = {
        movie_id: rating
        for movie_id, rating in user_ratings.items()
        if rating >= 4
    }

    if not liked_movies:
        return []

    recommendations = {}

    # Get precomputed similar movies for each liked movie
    for movie_id, rating in liked_movies.items():

        similar_movies = top_similar_movies.get(movie_id, [])

        for similar_movie_id, similarity_score in similar_movies:

            if similar_movie_id in user_ratings:
                continue

            if similarity_score <= 0:
                continue

            if similar_movie_id not in recommendations:
                recommendations[similar_movie_id] = [0, 0]

            recommendations[similar_movie_id][0] += similarity_score * rating
            recommendations[similar_movie_id][1] += similarity_score

    # Calculate weighted predicted ratings
    predicted_ratings = {
        movie_id: total_score / total_similarity
        for movie_id, (total_score, total_similarity) in recommendations.items()
    }

    # Sort recommendations
    sorted_recommendations = sorted(
        predicted_ratings.items(),
        key=lambda x: x[1],
        reverse=True
    )

    return sorted_recommendations[:top_n]