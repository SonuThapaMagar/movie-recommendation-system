export interface ChatRequest {
  message: string;
}

export interface ChatMovie {
  movie_id: number;
  title: string;
  genres: string | null;
  overview: string | null;
  rating: string | null;
  poster_url: string | null;
  release_date: string | null;
}

export interface ChatResponse {
  reply: string;
  movies: ChatMovie[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  movies?: ChatMovie[];
}
