import { api } from "@/api/api";
import type { ChatRequest, ChatResponse } from "@/types/chat/chat.types";

export const chatService = {
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    const response = await api.post<ChatResponse>("/api/chat/", request);

    return response.data;
  },
};
