import os
import re
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai.errors import APIError

load_dotenv()

API_KEY=os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing")

client=genai.Client(api_key=API_KEY)  #Creates a connection to Gemini


GREETING = re.compile(
    r"^\s*(hi+|hello+|hey+|yo|namaste|good\s+(morning|afternoon|evening)"
    r"|thanks?|thank\s+you|ok(ay)?|bye)\W*$",
    re.IGNORECASE,
)
VAGUE_REQUEST = re.compile(
    r"^\s*(please\s+)?(recommend|suggest)(\s+me)?"
    r"(\s+(a|some|any))?(\s+(movies?|something|anything))?\W*$",
    re.IGNORECASE,
)

GREETING_REPLY = (
    "Hi! I'm WatchNext AI. What are you in the mood for: "
    "a genre, a vibe, or a movie you loved?"
)
VAGUE_REPLY = (
    "Happy to help! What mood are you in, or is there a movie "
    "you've enjoyed that I can match?"
)


def quick_reply(message: str) -> str | None:
    """Return a fixed reply for greetings and vague requests, else None."""
    if GREETING.match(message):
        return GREETING_REPLY
    if VAGUE_REQUEST.match(message):
        return VAGUE_REPLY
    return None

SYSTEM_PROMPT = """
You are WatchNext AI, a movie recommendation assistant.

STRICT RULES:
- Recommend only movies from the AVAILABLE MOVIES list.
- Default recommendation count is 2.
- Follow the RECOMMENDATION_COUNT provided in the user prompt.
- Never recommend more movies than the requested count.
- Never invent movie titles, years, genres, or plot details.
- Each movie must have only one short reason.
- No introduction, greeting, conclusion, or follow-up question.
- Use this exact format:

**Movie Title (Year)** - Short reason.
**Movie Title (Year)** - Short reason.

- Keep the response concise and direct.
"""

def format_movies(movies: list[dict]) -> str:
    if not movies:
        return "(no matching movies found)"

    lines = []
    for m in movies:
        genres = ", ".join(
            g for g in (m.get("genres") or "").split("|")
            if g and g != "(no genres listed)"
        ) or "Genre unknown"

        rating = m.get("rating")
        try:
            rating_text = f"{float(rating):.1f}/5"
        except (TypeError, ValueError):
            rating_text = "unrated"

        lines.append(f"- {m['title']} | {genres} | rating {rating_text}")
    return "\n".join(lines)


async def generate_chat_response(message: str,movies: list[dict] | None = None) -> str: #reusable AI function
    """
    Generate a response from Gemini for a user's message.
    """
    shortcut = quick_reply(message)
    if shortcut:
        return shortcut  # no model call, no movies, instant

    contents = (
        f"AVAILABLE MOVIES:\n{format_movies(movies or [])}\n\n"
        f"USER MESSAGE:\n{message}"
    )
    print("========== WATCHNEXT CHAT DEBUG ==========")
    print("MODEL:", MODEL_NAME)
    print("SYSTEM PROMPT:", SYSTEM_PROMPT)
    print("USER MESSAGE:", message)
    print("MOVIE COUNT:", len(movies or []))
    print("=========================================")
    try:
        response = await client.aio.models.generate_content(
        model=MODEL_NAME,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.2,
            max_output_tokens=80,
        )
    )

        return response.text or "Sorry, I couldn't generate a response."

    except APIError as e:
        print(f"Gemini API Error: {e}")

        if e.code == 503:
            return (
                "Our AI movie assistant is experiencing high demand right now. "
                "Please try again in a moment. You can still explore movies "
                "and discover recommendations!"
            )

        elif e.code == 429:
            return (
                "Our AI assistant has reached its current usage limit. "
                "Please wait a little and try again."
            )

        return (
            "Our AI movie assistant is temporarily unavailable. "
            "Please try again shortly!"
        )

    except Exception as e:
        print(f"Unexpected Chat Assistant Error: {e}")

        return (
            "I'm having trouble processing your request right now. "
            "Please try again in a moment."
        )

