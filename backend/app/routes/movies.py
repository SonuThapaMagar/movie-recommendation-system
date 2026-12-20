from fastapi import APIRouter,Query,HTTPException,Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.services.movie_service import (get_all_movies,get_movie_by_id,get_popular_movies)
from app.services.recommendation_service import (get_movie_recommendations)
from app.schemas.movie import (MovieResponse,MovieListResponse)

router=APIRouter(prefix='/api/movies',tags=['Movies'])

@router.get("/get_movies", response_model=MovieListResponse)
def get_movies(
    limit: int = Query(default=50, ge=1, le=100),
    skip: int = Query(default=0, ge=0),
    # Search and genre
    search: str | None = Query(default=None),
    genre: str | None = Query(default=None),
    
    # Release year filters
    year_from: int | None = Query(default=None, ge=1800, le=2100),
    year_to: int | None = Query(default=None, ge=1800, le=2100),

    # Rating filters (0–10 scale)
    min_rating: float | None = Query(default=None, ge=0, le=10),
    max_rating: float | None = Query(default=None, ge=0, le=10),
    
    # Sorting
    sort_by: str = Query(
        default="movie_id",
        pattern="^(movie_id|title|rating|release_date)$"
    ),
    sort_order: str = Query(
        default="asc",
        pattern="^(asc|desc)$"
    ),
    
    db: Session = Depends(get_db)
):
     # Validate year range
    if year_from is not None and year_to is not None:
        if year_from > year_to:
            raise HTTPException(
                status_code=422,
                detail="year_from cannot be greater than year_to"
            )

    # Validate rating range
    if min_rating is not None and max_rating is not None:
        if min_rating > max_rating:
            raise HTTPException(
                status_code=422,
                detail="min_rating cannot be greater than max_rating"
            )

    return get_all_movies(
        db=db,
        limit=limit,
        skip=skip,
        search=search,
        genre=genre,
        year_from=year_from,
        year_to=year_to,
        min_rating=min_rating,
        max_rating=max_rating,
        sort_by=sort_by,
        sort_order=sort_order
    )
    
# Get popular movies
@router.get("/popular", response_model=MovieListResponse)
def popular_movies(
    limit: int = Query(default=20, ge=1, le=100),
    skip: int = Query(default=0, ge=0),
    db: Session = Depends(get_db)
):
    return get_popular_movies(
        db=db,
        limit=limit,
        skip=skip
    )
    
#Get movie by id
@router.get("/{movie_id}", response_model=MovieResponse)
def get_movie(
    movie_id: int,
    db: Session = Depends(get_db)
):
    movie = get_movie_by_id(db, movie_id)

    if movie is None:
        raise HTTPException(
            status_code=404,
            detail="Movie not found"
        )

    return movie

@router.get("/{movie_id}/recommendations")
def recommend_movies(movie_id:int,top_n:int=Query(default=10,ge=1,le=50),db:Session=Depends(get_db)):
    recommendations=get_movie_recommendations(db=db,movie_id=movie_id,top_n=top_n)
    if recommendations is None:
        raise HTTPException(status_code=404,detail="Movie not found")
    
    return {
        "movie_id": movie_id,
        "count": len(recommendations),
        "recommendations": recommendations
    }
    
