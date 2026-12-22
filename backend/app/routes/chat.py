from fastapi import APIRouter, HTTPException,Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.services.chat_service import chat_with_movies
from app.services.gemini_service import generate_chat_response
from app.schemas.chat import ChatRequest, ChatResponse

router=APIRouter(prefix="/api/chat",tags=["Chat Assistant"])

@router.post("/", response_model=ChatResponse)
async def chat_with_assistant(
    request: ChatRequest,
    db: Session = Depends(get_db)
):
    if not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty"
        )

    try:
        result = await chat_with_movies(
            db=db,
            message=request.message
        )

        return result

    except Exception as e:
        print(f"Chat Assistant Error: {e}")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate response. Please try again."
        )
    if not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty"
        )
    
    try:
        reply =await chat_with_movies(db=db,
            message=request.message)
        
        return reply
    
    except Exception as e:
        print(f"Chat Assistant Error: {e}")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate response. Please try again."
        )