import { streamFromAI } from "@/lib/ai-providers";
import { MENTOR_SYSTEM_PROMPT, ONBOARDING_SYSTEM_PROMPT } from "@/lib/openai";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages = body?.messages;
    const type = body?.type || "mentor";

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response("Hola, soy el mentor de inNOVA. ¿En qué puedo ayudarte?", {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    const systemPrompt =
      type === "onboarding"
        ? ONBOARDING_SYSTEM_PROMPT
        : MENTOR_SYSTEM_PROMPT;

    const encoder = new TextEncoder();
    const stream = streamFromAI(systemPrompt, messages.slice(-24), type);

    const readable = new ReadableStream({
      async start(controller) {
        try {
          let hasData = false;
          for await (const chunk of stream) {
            hasData = true;
            controller.enqueue(encoder.encode(chunk));
          }
          if (!hasData) {
            controller.enqueue(
              encoder.encode("¡Hola! Soy el mentor de inNOVA. Cuéntame qué te gustaría explorar hoy en Cartagena.")
            );
          }
        } catch (err) {
          console.error("Stream error:", err);
          controller.enqueue(
            encoder.encode("¿Podés repetir tu mensaje? Quiero asegurarme de darte la mejor respuesta.")
          );
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    console.error("AI chat error:", error);
    return new Response("¡Hola! Soy el mentor de inNOVA. ¿En qué puedo ayudarte hoy?", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
