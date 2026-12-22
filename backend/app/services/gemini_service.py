import os
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

API_KEY=os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing")

client=genai.Client(api_key=API_KEY)  #Creates a connection to Gemini

async def generate_chat_response(message: str) -> str: #reusable AI function
    """
    Generate a response from Gemini for a user's message.
    """
    response=await client.aio.models.generate_content(
        model=MODEL_NAME,
        contents=message,
        config=types.GenerateContentConfig(
            system_instruction="""
            You are WatchNext AI, a friendly movie assistant.

            Your responsibilities:
            - Help users discover movies.
            - Answer movie-related questions.
            - Suggest movies based on genre, mood, and preferences.
            - Keep responses simple, friendly, and concise.

            Important:
            - Never pretend you have checked the WatchNext database.
            - Do not claim a movie is available in WatchNext unless verified.
            - If you are unsure about movie information, say so.
            - Keep conversations focused on movies.
            """
        )
 
    )

    return response.text or "Sorry, I couldn't generate a response."