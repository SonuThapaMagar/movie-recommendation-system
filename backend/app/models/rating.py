from sqlalchemy import Column,Integer,Float, BigInteger,ForeignKey,UniqueConstraint
from sqlalchemy.orm import relationship
from app.database.database import Base

class Rating(Base):

    __tablename__ = "ratings"
    
    __table_args__=(
        UniqueConstraint(
            "user_id",
            "movie_id",
            name="uq_user_movie_rating"
        ),
    )
    
    rating_id=Column(
        Integer,
        primary_key=True,
        index=True)
    
    # Original MovieLens user ID
    dataset_user_id=Column(
        Integer,
        nullable=True,
        index=True)
    
    # Registered application user ID
    user_id = Column(
        Integer,
        ForeignKey("users.id",name="fk_ratings_user_id_users"),
        nullable=True,
        index=True)
    
    #Movie relationship
    movie_id=Column(
        Integer,
        ForeignKey("movies.movie_id"),
        nullable=False,
        index=True)
    
    #User's movie rating
    rating = Column(
        Float, 
        nullable=False)
    timestamp = Column(
        BigInteger, 
        nullable=True)
    
    # Relationship
    movie=relationship("Movie",back_populates="ratings")
    user = relationship("User", back_populates="ratings")