import { useEffect, useRef, useState } from "react";
import { Mic2, User } from "lucide-react";
import type { AssistantStatus } from "@/types/assistant/assistant.types";
import VapiModule from "@vapi-ai/web";
import botImg from "@/assets/favicon.svg";
import OwlLogo from "./OwlLogo";
import { statusLabels } from "@/constant/assistantStatus.constant";
import { ScrollArea } from "../ui/scroll-area";

const Vapi = (
  VapiModule as unknown as {
    default: typeof VapiModule;
  }
).default;

type Message = { role: "user" | "assistant"; text: string };

export default function VoiceAssistant() {
  const vapiRef = useRef<InstanceType<typeof Vapi> | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<AssistantStatus>("idle");
  const [transcript, setTranscript] = useState<Message[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  const publicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY;
  const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;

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
        setTranscript((previous) => [
          ...previous,
          {
            role: message.role === "user" ? "user" : "assistant",
            text: message.transcript,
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
    bottomRef.current?.scrollIntoView({ block: "nearest" });
  }, [transcript, isOpen]);

  const startCall = async () => {
    if (!vapiRef.current || !assistantId) return;

    try {
      setStatus("connecting");
      setErrorMessage("");
      setTranscript([]);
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

  const isActive =
    status === "connecting" || status === "connected" || status === "speaking";

  return (
    <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end gap-3">
      {/* Panel: hidden, not unmounted, so the call keeps running */}
      <div
        id="voice-panel"
        className={`${isOpen ? "block" : "hidden"} w-[calc(100vw-3rem)] max-w-sm rounded-3xl border border-sky-500/20 bg-background bg-[radial-gradient(circle_at_0%_0%,rgba(56,189,248,0.22),transparent_55%),radial-gradient(circle_at_100%_100%,rgba(37,99,235,0.18),transparent_55%)] p-6 shadow-xl shadow-blue-900/20`}
      >
        {/* Welcome view: only when no call is active */}
        {!isActive && (
          <div className="flex flex-col items-center gap-3 text-center">
            <h2 className="text-xl font-semibold">WatchNext Voice Assistant</h2>
            <p className="text-sm text-muted-foreground">
              Ask me to find your next favorite movie.
            </p>
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary shadow-lg">
              <OwlLogo variant="onPrimary" className="h-11 w-11" />
            </div>
            <span role="status" className="text-sm font-medium">
              {statusLabels[status]}
            </span>
            <button
              type="button"
              onClick={startCall}
              disabled={!publicKey || !assistantId}
              className="flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-3 text-primary-foreground disabled:opacity-50"
            >
              <Mic2 /> Start Conversation
            </button>
          </div>
        )}

        {errorMessage && (
          <p className="mt-4 text-center text-sm text-red-500">
            {errorMessage}
          </p>
        )}

        {/* Chat: during a call, and afterwards if there are messages */}
        {(isActive || transcript.length > 0) && (
          <ScrollArea className={isActive ? "h-[55vh] max-h-96" : "mt-5 h-48"}>
            <div className="space-y-3 pr-3">
              {transcript.map((message, index) => {
                const isUser = message.role === "user";

                return (
                  <div
                    key={index}
                    className={`flex items-end gap-2 ${isUser ? "flex-row-reverse" : ""}`}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      {isUser ? (
                        <User className="h-4 w-4" />
                      ) : (
                        <OwlLogo variant="onPrimary" className="h-5 w-5" />
                      )}
                    </div>
                    <p
                      className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                        isUser
                          ? "rounded-br-sm bg-primary text-primary-foreground"
                          : "rounded-bl-sm border bg-background"
                      }`}
                    >
                      {message.text}
                    </p>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>
        )}

        {/* Call controls */}
        {isActive && (
          <div className="mt-3 flex items-center justify-between border-t pt-3">
            <span role="status" className="text-sm text-muted-foreground">
              {statusLabels[status]}
            </span>
            <button
              type="button"
              onClick={endCall}
              className="cursor-pointer rounded-full bg-destructive px-4 py-2 text-sm text-destructive-foreground"
            >
              End
            </button>
          </div>
        )}
      </div>

      {/* Floating button: bounces only while closed */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="voice-panel"
        aria-label={
          isOpen ? "Minimize voice assistant" : "Open voice assistant"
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
