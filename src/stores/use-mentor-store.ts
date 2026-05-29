import { create } from "zustand";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface MentorState {
  messages: ChatMessage[];
  isStreaming: boolean;
  addMessage: (message: Omit<ChatMessage, "id" | "timestamp">) => void;
  updateLastAssistant: (content: string) => void;
  setStreaming: (streaming: boolean) => void;
  clearMessages: () => void;
}

export const useMentorStore = create<MentorState>((set) => ({
  messages: [
    {
      id: "welcome",
      role: "assistant",
      content:
        "¡Hola! Soy tu mentor IA en YouthOS. Estoy aquí para ayudarte a descubrir oportunidades, construir tu ruta profesional y conectar con el ecosistema juvenil de Cartagena. ¿En qué te gustaría trabajar hoy?",
      timestamp: new Date(),
    },
  ],
  isStreaming: false,
  addMessage: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          ...message,
          id: crypto.randomUUID(),
          timestamp: new Date(),
        },
      ],
    })),
  updateLastAssistant: (content) =>
    set((state) => {
      const messages = [...state.messages];
      const last = messages[messages.length - 1];
      if (last?.role === "assistant") {
        messages[messages.length - 1] = { ...last, content };
      }
      return { messages };
    }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  clearMessages: () =>
    set({
      messages: [
        {
          id: "welcome",
          role: "assistant",
          content: "¡Empecemos de nuevo! ¿Qué te gustaría explorar?",
          timestamp: new Date(),
        },
      ],
    }),
}));
