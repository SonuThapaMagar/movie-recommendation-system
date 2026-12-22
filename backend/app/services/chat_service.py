import json

from sqlalchemy.orm import Session
from google.genai import types

from app.models.movie import Movie
from app.services.gemini_service import client, MODEL_NAME


async def chat_with_movies(db: Session, message: str):
    """
    Understand the user's request, search WatchNext movies,
    and generate an answer grounded in database results.
    """

    # Ask Gemini to identify the movie search intent
    intent_response = await client.aio.models.generate_content(
        model=MODEL_NAME,
        contents=f"""
        Extract movie search information from this user message.

        Return JSON only in this format:
        {{
            "search": null,
            "genre": null
        }}

        Rules:
        - search: a movie title or keyword to search for
        - genre: a movie genre such as Sci-Fi, Comedy, Drama,
          Action, Horror, Romance, Animation, or Thriller
        - If the user asks for a specific genre, fill genre.
        - If the user asks about a specific movie title, fill search.
        - If neither applies, use null.

        User message: {message}
        """,
        config=types.GenerateContentConfig(
            response_mime_type="application/json"
        )
    )

    intent = json.loads(intent_response.text or "{}")

    search = intent.get("search")
    genre = intent.get("genre")

    # Search the WatchNext database
    query = db.query(Movie)

    if search:
        query = query.filter(
            Movie.title.ilike(f"%{search}%")
        )

    if genre:
        query = query.filter(
            Movie.genres.ilike(f"%{genre}%")
        )

    movies = query.limit(10).all()

    # Convert database movies into simple data
    movie_data = [
        {
            "movie_id": movie.movie_id,
            "title": movie.title,
            "genres": movie.genres,
            "overview": movie.overview,
            "rating": movie.rating,
            "poster_url": movie.poster_url,
            "release_date": movie.release_date,
        }
        for movie in movies
    ]

    # Ask Gemini to answer using actual database results
    response = await client.aio.models.generate_content(
        model=MODEL_NAME,
        contents=f"""
        You are WatchNext, a friendly movie recommendation assistant.

        User message:
        {message}

        Movies found in the WatchNext database:
        {json.dumps(movie_data)}

        Instructions:
        - Recommend only movies present in the provided results.
        - Do not invent movie titles.
        - Explain briefly why the results may suit the user.
        - If no movies were found, politely say so.
        - Keep the response friendly and concise.
        """,
    )

    return {
        "reply": response.text or "Sorry, I couldn't generate a response.",
        "movies": movie_data,
    }
