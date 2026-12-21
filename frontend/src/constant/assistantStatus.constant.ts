import type { AssistantStatus } from "@/types/assistant/assistant.types";

export const statusLabels: Record<AssistantStatus, string> = {
  idle: "Ready to talk",
  connecting: "Connecting...",
  connected: "Listening...",
  speaking: "Assistant is speaking...",
  error: "Something went wrong",
};
