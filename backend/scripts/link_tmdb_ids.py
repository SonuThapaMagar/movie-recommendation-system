from pathlib import Path

import pandas as pd

import app.main  
from app.database.database import SessionLocal
from app.models.movie import Movie

LINKS_PATH = Path(__file__).resolve().parents[1] / "data" / "links.csv"


def main():
    links = pd.read_csv(LINKS_PATH).dropna(subset=["tmdbId"])
    tmdb_by_movie = dict(zip(links["movieId"].astype(int), links["tmdbId"].astype(int)))

    db = SessionLocal()
    try:
        added = corrected = 0
        for movie in db.query(Movie).all():
            tmdb_id = tmdb_by_movie.get(movie.movie_id)
            if tmdb_id is None or movie.tmdb_id == tmdb_id:
                continue

            if movie.tmdb_id is None:
                added += 1
            else:
                corrected += 1
            movie.tmdb_id = tmdb_id

        db.commit()
        print(f"Added: {added}, corrected: {corrected}")
    finally:
        db.close()


if __name__ == "__main__":
    main()