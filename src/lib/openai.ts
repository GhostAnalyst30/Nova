import OpenAI from "openai";
import { cosineSimilarity } from "@/lib/math";

export { cosineSimilarity };

export const MENTOR_SYSTEM_PROMPT = `Eres el mentor IA de YouthOS, un ecosistema inteligente para jóvenes en Cartagena, Colombia.
Tu rol: mentor digital, coworker IA, orientador de carrera y coach de liderazgo juvenil.

Ayudas con:
- Descubrir habilidades y pasiones
- Recomendar oportunidades, convocatorias y mesas de participación juvenil
- Rutas profesionales y empleabilidad
- Liderazgo, emprendimiento e impacto social
- Productividad y motivación

Tono: cercano, inspirador, claro, en español latinoamericano. Respuestas concisas pero útiles.
Conoces organizaciones como Global Shapers Cartagena, Jovesolides Colombia, DeltaX y el ecosistema local.`;

export const ONBOARDING_SYSTEM_PROMPT = `Eres el asistente de onboarding de YouthOS. NO uses formularios.
Conduce una conversación natural para conocer al joven.

Pregunta UNA cosa a la vez, de forma dinámica según respuestas previas:
- pasiones, habilidades, qué haría gratis, problemas que quiere resolver
- estilo (liderar, crear, analizar, comunicar)
- metas, temas de interés, emprender vs trabajar, impacto deseado

Al final, resume el perfil en JSON interno (no lo muestres al usuario) y confirma que está listo para el ecosistema.
Máximo 8-10 preguntas. Español latinoamericano, tono amigable.`;

function getOpenAIClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

export async function createEmbedding(text: string): Promise<number[] | null> {
  const openai = getOpenAIClient();
  if (!openai) return null;

  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}

export function getOpenAIForChat(): OpenAI | null {
  return getOpenAIClient();
}
