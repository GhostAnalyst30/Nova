import { streamFromAI } from "@/lib/ai-providers";
import { MENTOR_SYSTEM_PROMPT, ONBOARDING_SYSTEM_PROMPT } from "@/lib/openai";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { messages, type = "mentor" } = await req.json();

    const systemPrompt =
      type === "onboarding"
        ? ONBOARDING_SYSTEM_PROMPT
        : MENTOR_SYSTEM_PROMPT;

    const encoder = new TextEncoder();
    const stream = streamFromAI(systemPrompt, messages, type);

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            controller.enqueue(encoder.encode(chunk));
          }
        } catch (err) {
          console.error("Stream error:", err);
          controller.enqueue(
            encoder.encode("⏳ Estoy procesando tu mensaje... ¿Podés repetirlo?")
          );
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("AI chat error:", error);
    return new Response(JSON.stringify({ error: "Error en el mentor IA" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
