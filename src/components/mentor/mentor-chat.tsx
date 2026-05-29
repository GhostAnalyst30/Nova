"use client";

import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Loader2 } from "lucide-react";
import { useMentorStore, type ChatMessage } from "@/stores/use-mentor-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MarkdownText } from "@/components/ui/markdown-text";
import { cn } from "@/lib/utils";

interface MentorChatProps {
  type?: "mentor" | "onboarding";
  className?: string;
}

export function MentorChat({ type = "mentor", className }: MentorChatProps) {
  const messages = useMentorStore((s) => s.messages);
  const isStreaming = useMentorStore((s) => s.isStreaming);
  const addMessage = useMentorStore((s) => s.addMessage);
  const updateLastAssistant = useMentorStore((s) => s.updateLastAssistant);
  const setStreaming = useMentorStore((s) => s.setStreaming);

  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isStreaming) return;

    setInput("");
    addMessage({ role: "user", content: text });
    addMessage({ role: "assistant", content: "" });
    setStreaming(true);

    const store = useMentorStore.getState();
    const history = store.messages.slice(0, -1);

    const apiMessages = history
      .filter((m) => m.id !== "welcome" || m.role === "user")
      .map((m) => ({ role: m.role, content: m.content }));

    apiMessages.push({ role: "user" as const, content: text });

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages.slice(-20),
          type,
        }),
      });

      if (!res.ok) {
        updateLastAssistant("No pude conectar con el mentor. Intenta de nuevo.");
        setStreaming(false);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let full = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          full += chunk;
          updateLastAssistant(full);
        }
      }

      if (!full.trim()) {
        updateLastAssistant("¡Hola! Soy el mentor de inNOVA. Cuéntame qué te gustaría explorar hoy en Cartagena.");
      }
    } catch {
      updateLastAssistant("No pude conectar con el mentor. Intenta de nuevo.");
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className={cn("flex flex-col h-full glass rounded-2xl overflow-hidden", className)}>
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500">
          <Bot className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-medium text-white text-sm">
            {type === "onboarding" ? "Onboarding IA" : "Mentor inNOVA"}
          </p>
          <p className="text-xs text-zinc-500">Siempre disponible</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px] max-h-[500px]">
        <AnimatePresence initial={false}>
          {messages.map((msg: ChatMessage) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn("flex gap-3", msg.role === "user" && "flex-row-reverse")}
            >
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                  msg.role === "assistant"
                    ? "bg-violet-500/20 text-violet-400"
                    : "bg-cyan-500/20 text-cyan-400"
                )}
              >
                {msg.role === "assistant" ? (
                  <Bot className="h-4 w-4" />
                ) : (
                  <User className="h-4 w-4" />
                )}
              </div>
              <div
                className={cn(
                  "rounded-2xl px-4 py-2.5 text-sm max-w-[85%] leading-relaxed",
                  msg.role === "assistant"
                    ? "bg-white/5 text-zinc-200"
                    : "bg-violet-600/30 text-white"
                )}
              >
                {msg.role === "assistant" ? (
                  msg.content ? (
                    <MarkdownText content={msg.content} />
                  ) : isStreaming ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null
                ) : (
                  msg.content
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="border-t border-white/10 p-4 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
          placeholder="Escribe tu mensaje..."
          disabled={isStreaming}
        />
        <Button size="icon" onClick={sendMessage} disabled={isStreaming || !input.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
