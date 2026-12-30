from sqlalchemy.orm import Session,object_session
from sqlalchemy import func, cast, Float, Integer, case
from app.models.movie import Movie
from app.models.rating import Rating
from app.services.tmdb_service import get_movie_details

# Convert SQLAlchemy Movie object into a Python dictionary
def _movie_to_dict(movie:Movie):    
    if (
    not movie.poster_url
    or not movie.overview
    or movie.rating is None
    or not movie.release_date
    ):
        details = get_movie_details(movie.title)

        if details:
            for field in ("tmdb_id", "poster_url", "overview", "rating", "release_date"):
                value = details.get(field)
                if value is not None:
                    setattr(movie, field, str(value) if field == "rating" else value)

            object_session(movie).commit()
        
    return {
        "movieId": movie.movie_id,
        "title": movie.title,
        "genres": movie.genres or "",
        "tmdb_id": movie.tmdb_id,
        "poster_url": movie.poster_url,
        "overview": movie.overview,
        "rating": movie.rating,
        "release_date": movie.release_date,
    }

# Get all movies with advanced filtering, sorting, and pagination
def get_all_movies(
    db: Session,
    limit: int = 20,
    skip: int = 0,
    search: str | None = None,
    genre: str | None = None,
    year_from: int | None = None,
    year_to: int | None = None,
    min_rating: float | None = None,
    max_rating: float | None = None,
    sort_by: str = "movie_id",
    sort_order: str = "asc"
):
    query = db.query(Movie)

    # 1. Search movies by title
    if search:
        query = query.filter(
            Movie.title.ilike(f"%{search}%")
        )

    # 2. Filter movies by genre
    if genre:
        query = query.filter(
            Movie.genres.ilike(f"%{genre}%")
        )

    # 3. Extract release year safely
    # Only consider release dates beginning with a four-digit year.
    year_expression = case(
        (
            Movie.release_date.op("~")(r"^[0-9]{4}"),
            cast(func.substring(Movie.release_date, 1, 4), Integer)
        ),
        else_=None
    )

    if year_from is not None:
        query = query.filter(
            year_expression >= year_from
        )

    if year_to is not None:
        query = query.filter(
            year_expression <= year_to
        )

    # 4. Convert text rating into a numeric value safely
    rating_expression = case(
        (
            Movie.rating.op("~")(r"^[0-9]+(\.[0-9]+)?$"),
            cast(Movie.rating, Float)
        ),
        else_=None
    )

    if min_rating is not None:
        query = query.filter(
            rating_expression >= min_rating
        )

    if max_rating is not None:
        query = query.filter(
            rating_expression <= max_rating
        )

    # 5. Count matching movies before pagination
    total_count = query.count()

    # 6. Define allowed sorting columns
    sort_columns = {
        "movie_id": Movie.movie_id,
        "title": Movie.title,
        "rating": rating_expression,
        "release_date": Movie.release_date
    }

    # Use movie_id if an unsupported sort option is provided
    sort_column = sort_columns.get(sort_by, Movie.movie_id)

    # Apply ascending or descending order
    if sort_order.lower() == "desc":
        query = query.order_by(sort_column.desc().nullslast())
    else:
        query = query.order_by(sort_column.asc().nullslast())

    # 7. Apply pagination
    movies = (
        query
        .offset(skip)
        .limit(limit)
        .all()
    )

    # 8. Convert SQLAlchemy objects into response dictionaries
    movie_data = [
        _movie_to_dict(movie)
        for movie in movies
    ]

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