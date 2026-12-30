from datetime import date
import httpx

import app.main 
from app.database.database import SessionLocal
from app.models.movie import Movie
from app.services.tmdb_service import TMDB_API_KEY, TMDB_BASE_URL, TMDB_IMAGE_URL

START_YEAR = 2018
PAGES_PER_YEAR = 5  # 20 movies per page
ID_OFFSET = 1_000_000

# TMDB genre IDs -> MovieLens-style names
GENRES = {
    28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
    99: "Documentary", 18: "Drama", 10751: "Children", 14: "Fantasy",
    36: "History", 27: "Horror", 10402: "Musical", 9648: "Mystery",
    10749: "Romance", 878: "Sci-Fi", 53: "Thriller", 10752: "War", 37: "Western",
}


def fetch_page(client, year, page):
    response = client.get(f"{TMDB_BASE_URL}/discover/movie", params={
        "api_key": TMDB_API_KEY,
        "primary_release_date.gte": f"{year}-01-01",
        "primary_release_date.lte": min(f"{year}-12-31", date.today().isoformat()),
        "sort_by": "popularity.desc",
        "vote_count.gte": 50,  # skip obscure entries
        "page": page,
    })
    response.raise_for_status()
    return response.json()["results"]


def to_movie(item):
    year = item["release_date"][:4]
    poster = item.get("poster_path")
    return Movie(
        movie_id=ID_OFFSET + item["id"],
        tmdb_id=item["id"],
        title=f"{item['title'][:245]} ({year})",
        genres="|".join(GENRES[g] for g in item["genre_ids"] if g in GENRES),
        poster_url=f"{TMDB_IMAGE_URL}{poster}" if poster else None,
        overview=item.get("overview"),
        rating=str(item.get("vote_average")),
        release_date=item["release_date"],
    )


def main():
    db = SessionLocal()
    try:
        existing = {tmdb_id for (tmdb_id,) in db.query(Movie.tmdb_id)}
        added = 0

        with httpx.Client(timeout=10.0) as client:
            for year in range(START_YEAR, date.today().year + 1):
                for page in range(1, PAGES_PER_YEAR + 1):
                    for item in fetch_page(client, year, page):
                        if item["id"] in existing:
                            continue
                        db.add(to_movie(item))
                        existing.add(item["id"])
                        added += 1
                db.commit()
                print(f"{year} done, total added: {added}")
    finally:
        db.close()


if __name__ == "__main__":
    main()