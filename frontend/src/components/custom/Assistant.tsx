import { useEffect, useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { Loader2, MessageCircle, Mic2, Send, User, X } from "lucide-react";
import type { AssistantStatus } from "@/types/assistant/assistant.types";
import VapiModule from "@vapi-ai/web";
import botImg from "@/assets/favicon.svg";
import OwlLogo from "../common/OwlLogo";
import { statusLabels } from "@/constant/assistantStatus.constant";
import { ScrollArea } from "../ui/scroll-area";
import type { ChatMovie } from "@/types/chat/chat.types";
import { chatService } from "@/services/chatService";
import ChatMarkdown from "./ChatMarkdown";

const Vapi = (
  VapiModule as unknown as {
    default: typeof VapiModule;
  }
).default;

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  movies?: ChatMovie[];
  source: "text" | "voice";
};

export default function Assistant() {
  const vapiRef = useRef<InstanceType<typeof Vapi> | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<AssistantStatus>("idle");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const publicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY;
  const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;

  const isActive =
    status === "connecting" || status === "connected" || status === "speaking";

  // Create Vapi once and listen for events
  useEffect(() => {
    if (!publicKey || !assistantId) {
      setErrorMessage("Vapi credentials are missing.");
      setStatus("error");
      return;
    }

    const vapi = new Vapi(publicKey);
    vapiRef.current = vapi;
    vapi.setVolume(1);

    vapi.on("call-start", () => {
      setStatus("connected");
      setErrorMessage("");
    });
    vapi.on("call-end", () => setStatus("idle"));
    vapi.on("speech-start", () => setStatus("speaking"));
    vapi.on("speech-end", () => setStatus("connected"));

    vapi.on("message", (message) => {
      if (message.type === "transcript" && message.transcriptType === "final") {
        const role = message.role === "user" ? "user" : "assistant";

        setMessages((previous) => [
          ...previous,
          {
            id: crypto.randomUUID(),
            role,
            text: message.transcript,
            source: "voice",
          },
        ]);
      }
    });

    vapi.on("error", (error) => {
      console.error("Vapi error:", error);
      setErrorMessage(
        error?.type === "audio-start-failed"
          ? "Your browser blocked the audio. Allow autoplay, then start again."
          : "Voice assistant encountered an error.",
      );
      setStatus("error");
    });

    return () => {
      vapi.stop();
      vapiRef.current = null;
    };
  }, [publicKey, assistantId]);

  // Keep the newest message in view
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [messages, isOpen, isLoading]);

  const sendTextMessage = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const messageText = input.trim();

    if (!messageText || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      text: messageText,
      source: "text",
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await chatService.sendMessage({
        message: messageText,
      });

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: response.reply,
        movies: response.movies,
        source: "text",
      };

      setMessages((previous) => [...previous, assistantMessage]);
    } catch (error) {
      console.error("Chat request failed:", error);

      setErrorMessage("Unable to get a response. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Start voice conversation.
  const startCall = async () => {
    if (!vapiRef.current || !assistantId) return;

    try {
      setStatus("connecting");
      setErrorMessage("");

      await vapiRef.current.start(assistantId);
    } catch (error) {
      console.error("Failed to start Vapi call:", error);
      setErrorMessage("Unable to start voice assistant.");
      setStatus("error");
    }
  };

  const endCall = () => {
    vapiRef.current?.stop();
    setStatus("idle");
  };

  // Clear the visible conversation.
  const clearChat = () => {
    if (isActive) {
      endCall();
    }

    setMessages([]);
    setErrorMessage("");
    setInput("");
  };

  return (
    <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end gap-3">
      {/* Assistant panel */}
      <div
        id="assistant-panel"
        className={`${
          isOpen ? "flex" : "hidden"
        } w-[calc(100vw-3rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-sky-500/20 bg-background shadow-xl shadow-blue-900/20`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b bg-primary/5 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
              <OwlLogo variant="onPrimary" className="h-6 w-6" />
            </div>

            <div>
              <h2 className="font-semibold">WatchNext AI</h2>

              <p className="text-xs text-muted-foreground">
                {isActive
                  ? statusLabels[status]
                  : "Your personal movie assistant"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={clearChat}
              title="Clear conversation"
              aria-label="Clear conversation"
              className="rounded-full p-2 hover:bg-muted"
            >
              <MessageCircle className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              title="Minimize assistant"
              aria-label="Minimize assistant"
              className="rounded-full p-2 hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="h-[55vh] max-h-[420px] min-h-[250px]">
          <div className="space-y-4 p-4">
            {/* Welcome message */}
            {messages.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary">
                  <OwlLogo variant="onPrimary" className="h-9 w-9" />
                </div>

                <h3 className="font-semibold">Hi! I'm WatchNext AI</h3>

                <p className="max-w-[240px] text-sm text-muted-foreground">
                  Tell me your mood, favorite genre, or a movie you're
                  interested in. I can help you discover your next movie.
                </p>
              </div>
            )}

            {/* Conversation messages */}
            {messages.map((message) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={message.id}
                  className={`flex items-start gap-2 ${
                    isUser ? "flex-row-reverse" : ""
                  }`}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    {isUser ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <OwlLogo variant="onPrimary" className="h-5 w-5" />
                    )}
                  </div>

                  <div
                    className={`max-w-[80%] space-y-2 ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`wrap-break-word rounded-2xl px-3 py-2 text-sm ${
                        isUser
                          ? "rounded-br-sm bg-primary text-primary-foreground"
                          : "rounded-bl-sm border bg-background"
                      }`}
                    >
                      {isUser ? (
                        message.text
                      ) : (
                        <ChatMarkdown content={message.text} />
                      )}
                    </div>

                    {/* Movie recommendations returned by backend */}
                    {message.movies && message.movies.length > 0 && (
                      <div className="w-full space-y-2">
                        {message.movies.map((movie) => (
                          <div
                            key={movie.movie_id}
                            className="flex gap-3 rounded-xl border bg-card p-2"
                          >
                            {movie.poster_url ? (
                              <img
                                src={movie.poster_url}
                                alt={movie.title}
                                className="h-20 w-14 shrink-0 rounded-md object-cover"
                              />
                            ) : (
                              <div className="flex h-20 w-14 shrink-0 items-center justify-center rounded-md bg-muted text-xs">
                                Movie
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="line-clamp-2 text-sm font-semibold">
                                {movie.title}
                              </p>

                              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                {movie.genres || "Genre unavailable"}
                              </p>

                              {movie.rating && (
                                <p className="mt-1 text-xs">
                                  Rating: {movie.rating}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <OwlLogo variant="onPrimary" className="h-5 w-5" />
                </div>

                <div className="flex items-center gap-2 rounded-2xl border bg-background px-3 py-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        {/* Error message */}
        {errorMessage && (
          <p className="px-4 pb-2 text-sm text-red-500">{errorMessage}</p>
        )}

        {/* Input and voice controls */}
        <div className="border-t bg-background p-3">
          <form onSubmit={sendTextMessage} className="flex items-center gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about a movie..."
              disabled={isLoading || isActive}
              className="min-w-0 flex-1 rounded-full border bg-muted/30 px-4 py-3 text-sm outline-none focus:border-primary disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!input.trim() || isLoading || isActive}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>

          {/* Voice control */}
          <div className="mt-3 flex items-center justify-center">
            {!isActive ? (
              <button
                type="button"
                onClick={startCall}
                disabled={!publicKey || !assistantId || isLoading}
                className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50 cursor-pointer"
              >
                <Mic2 className="h-4 w-4" />
                Talk to WatchNext AI
              </button>
            ) : (
              <button
                type="button"
                onClick={endCall}
                className="flex items-center gap-2 rounded-full bg-destructive px-4 py-2 text-sm text-white"
              >
                <Mic2 className="h-4 w-4" />
                End voice conversation
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Single floating assistant button */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="assistant-panel"
        aria-label={
          isOpen ? "Minimize WatchNext assistant" : "Open WatchNext assistant"
        }
        className={`relative cursor-pointer rounded-full bg-primary p-2 text-primary-foreground shadow-lg ${
          isOpen ? "" : "animate-bounce"
        }`}
      >
        <img src={botImg} alt="" className="h-8 w-8" />

        {isActive && (
          <span className="absolute right-0 top-0 h-3 w-3 rounded-full bg-green-500" />
        )}
      </button>
    </div>
  );
}
