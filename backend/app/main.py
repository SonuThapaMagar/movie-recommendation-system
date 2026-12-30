import time
from fastapi import FastAPI,Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi import HTTPException
from app.utils.exception_handlers import(http_Exception_handler,validation_exception_handler)
from app.routes.movies import router as movie_router
from app.routes.auth import router as auth_router
from app.routes.favorites import router as favorite_router
from app.routes.watchlist import router as watchlist_router
from app.routes.ratings import router as rating_router
from app.routes.users import router as user_router
from app.routes.recommendations import router as recommendation_router
from app.routes.chat import router as chat_router

app=FastAPI(title="Movie Recommendation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://movie-recommendation-system-topaz.vercel.app",
        "https://movie-recommendation-system-git-main-sonuthapamagars-projects.vercel.app",
],
    allow_credentials=True,
    allow_headers=["*"],
    allow_methods=["*"],
    allow_origin_regex=r"https://movie-recommendation-system-.*-sonuthapamagars-projects\.vercel\.app",
)

@app.middleware("http")
async def log_time(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    print(f"{request.url.path} took {time.perf_counter() - start:.2f}s")
    return response

@app.get("/")
def home():
    return {"message": "Movie Recommendation API is running"}

app.include_router(movie_router)
app.include_router(auth_router)
app.include_router(favorite_router)
app.include_router(watchlist_router)
app.include_router(rating_router)
app.include_router(user_router)
app.include_router(recommendation_router)
app.include_router(chat_router)

app.add_exception_handler(
    HTTPException,
    http_Exception_handler
)

app.add_exception_handler(
    RequestValidationError,
    validation_exception_handler
)