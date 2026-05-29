type ProviderName = "groq" | "openai" | "huggingface" | "fallback";

interface ProviderConfig {
  name: ProviderName;
  priority: number;
  available: () => boolean;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface AISetup {
  provider: ProviderName;
  model: string;
}

const PROVIDERS: ProviderConfig[] = [
  {
    name: "groq",
    priority: 1,
    available: () => !!process.env.GROQ_API_KEY,
  },
  {
    name: "huggingface",
    priority: 2,
    available: () => !!process.env.HUGGINGFACE_API_KEY,
  },
  {
    name: "openai",
    priority: 3,
    available: () => !!process.env.OPENAI_API_KEY,
  },
  {
    name: "fallback",
    priority: 4,
    available: () => true,
  },
];

export function getBestProvider(): AISetup {
  const sorted = [...PROVIDERS].sort((a, b) => a.priority - b.priority);
  for (const p of sorted) {
    if (p.available()) {
      return {
        provider: p.name,
        model: getModelForProvider(p.name),
      };
    }
  }
  return { provider: "fallback", model: "local" };
}

function getModelForProvider(name: ProviderName): string {
  switch (name) {
    case "groq":
      return "mixtral-8x7b-32768";
    case "huggingface":
      return "mistralai/Mistral-7B-Instruct-v0.3";
    case "openai":
      return "gpt-4o-mini";
    case "fallback":
      return "local";
  }
}

export async function* streamFromAI(
  systemPrompt: string,
  messages: ChatMessage[],
  type: string = "mentor"
): AsyncGenerator<string> {
  const { provider, model } = getBestProvider();

  switch (provider) {
    case "groq":
      yield* streamGroq(systemPrompt, messages, model);
      break;
    case "huggingface":
      yield* streamHuggingFace(systemPrompt, messages, model);
      break;
    case "openai":
      yield* streamOpenAI(systemPrompt, messages, model);
      break;
    case "fallback":
      yield* streamFallback(messages, type);
      break;
  }
}

async function* streamGroq(
  systemPrompt: string,
  messages: ChatMessage[],
  model: string
): AsyncGenerator<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    yield* streamFallback(messages, "mentor");
    return;
  }

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      stream: true,
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!res.ok) {
    yield* streamFallback(messages, "mentor");
    return;
  }

  const reader = res.body?.getReader();
  if (!reader) return;

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === "data: [DONE]") continue;
      if (!trimmed.startsWith("data: ")) continue;
      try {
        const json = JSON.parse(trimmed.slice(6));
        const text = json.choices?.[0]?.delta?.content || "";
        if (text) yield text;
      } catch {
        // skip parse errors
      }
    }
  }
}

async function* streamHuggingFace(
  systemPrompt: string,
  messages: ChatMessage[],
  model: string
): AsyncGenerator<string> {
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  if (!apiKey) {
    yield* streamFallback(messages, "mentor");
    return;
  }

  const prompt = `${systemPrompt}\n\n${messages.map((m) => `${m.role}: ${m.content}`).join("\n")}\nassistant:`;

  const res = await fetch(
    `https://api-inference.huggingface.co/models/${model}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: prompt, stream: true }),
    }
  );

  if (!res.ok) {
    yield* streamFallback(messages, "mentor");
    return;
  }

  const text = await res.text();
  yield text;
}

async function* streamOpenAI(
  systemPrompt: string,
  messages: ChatMessage[],
  model: string
): AsyncGenerator<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    yield* streamFallback(messages, "mentor");
    return;
  }

  const { OpenAI } = await import("openai");
  const openai = new OpenAI({ apiKey });

  const stream = await openai.chat.completions.create({
    model,
    messages: [{ role: "system", content: systemPrompt }, ...messages],
    stream: true,
    temperature: 0.7,
    max_tokens: 1024,
  });

  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || "";
    if (text) yield text;
  }
}

const FALLBACK_RESPONSES: Record<string, string[]> = {
  mentor: [
    "¡Qué interesante! Cuéntame más sobre lo que te apasiona y puedo ayudarte a encontrar oportunidades en Cartagena que se alineen con tus intereses. 💡",
    "En Cartagena hay muchas oportunidades para jóvenes como vos. ¿Has explorado las becas de Jovesolides o los espacios de liderazgo de Global Shapers?",
    "El ecosistema juvenil de Cartagena está lleno de posibilidades. Podemos trazar juntos una ruta desde tus habilidades actuales hasta las oportunidades que te interesan. ¿Por dónde querés empezar?",
    "YouthOS te conecta con convocatorias, becas, eventos y espacios de participación en Cartagena. ¿Qué área te llama más la atención: liderazgo, tecnología, emprendimiento o participación ciudadana?",
    "¡Excelente pregunta! Te recomiendo explorar el grafo de oportunidades para visualizar cómo tus habilidades se conectan con becas, empleos y eventos en Cartagena. Es como un mapa neuronal de tu futuro.",
    "En Cartagena hay espacios como la Mesa de Participación Juvenil, hackathons de DeltaX y programas de liderazgo ambiental. ¿Te gustaría saber más sobre alguno en particular?",
    "Estoy acá para ayudarte a descubrir tu camino. Contame sobre tus habilidades y sueños, y juntos encontremos las mejores oportunidades cerca de tu barrio en Cartagena. 🚀",
  ],
  onboarding: [
    "¡Hola! Soy tu guía en YouthOS. Para conocerte mejor, cuéntame: ¿qué es lo que más te apasiona hacer? Puede ser estudiar, crear, liderar, programar... lo que sea que te emocione.",
    "¡Qué bien! ¿Y qué habilidades tenés o te gustaría desarrollar? Por ejemplo: tecnología, liderazgo, arte, comunicación, emprendimiento...",
    "Genial. Contame, ¿preferís trabajar en equipo liderando proyectos, crear cosas nuevas, analizar datos y resolver problemas, o comunicar ideas e inspirar a otros?",
    "Entendido. ¿Cuál es tu meta más grande a corto plazo? Algo que te gustaría lograr en los próximos meses.",
    "Perfecto. Por último, ¿qué problema de Cartagena te gustaría ayudar a resolver? Esto me ayuda a encontrar las mejores oportunidades de impacto social para vos.",
    "¡Ya tengo un buen perfil tuyo! Resumiendo lo que me contaste, puedo conectarte con oportunidades de becas, empleos, eventos y espacios de liderazgo en Cartagena. ¿Listo para empezar?",
  ],
};

export function pickFallbackResponse(type: string, userMessage: string): string {
  const responses = FALLBACK_RESPONSES[type] || FALLBACK_RESPONSES.mentor;
  const index = userMessage.length % responses.length;

  let response = responses[index];

  if (userMessage.toLowerCase().includes("beca") || userMessage.toLowerCase().includes("becas")) {
    response =
      "🎓 Hay becas disponibles como la Beca Emprendimiento Social de Jovesolides Colombia en Getsemaní. También hay programas de liderazgo juvenil. ¿Te gustaría saber más de alguna?";
  } else if (userMessage.toLowerCase().includes("trabajo") || userMessage.toLowerCase().includes("empleo")) {
    response =
      "💼 En Cartagena hay vacantes en tecnología, community management y más. El Bootcamp Full Stack en Manga puede ayudarte a conseguir empleo tech. ¿Buscas algo remoto o presencial?";
  } else if (userMessage.toLowerCase().includes("evento") || userMessage.toLowerCase().includes("hackathon")) {
    response =
      "🚀 El Hackathon Genius Fest 2026 en Manga es el próximo gran evento. 48 horas de innovación social con premios y conexión con incubadoras. ¿Te interesaría participar?";
  } else if (userMessage.toLowerCase().includes("liderazgo") || userMessage.toLowerCase().includes("participación")) {
    response =
      "🗳️ La Mesa de Participación Juvenil del Distrito es un espacio permanente para incidir en políticas públicas. También Global Shapers Cartagena tiene programas de liderazgo. ¿Te gustaría unirte?";
  }

  return response;
}

async function* streamFallback(
  messages: ChatMessage[],
  type: string
): AsyncGenerator<string> {
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const text = lastUser?.content || "";

  const response = pickFallbackResponse(type, text);

  for (let i = 0; i < response.length; i++) {
    yield response[i];
    await new Promise((r) => setTimeout(r, 15));
  }
}

export function getProviderStatus(): {
  groq: boolean;
  huggingface: boolean;
  openai: boolean;
  active: ProviderName;
} {
  return {
    groq: !!process.env.GROQ_API_KEY,
    huggingface: !!process.env.HUGGINGFACE_API_KEY,
    openai: !!process.env.OPENAI_API_KEY,
    active: getBestProvider().provider,
  };
}

/** Respuesta JSON completa (extracción de oportunidades, etc.) */
export async function completeJSON<T>(
  systemPrompt: string,
  userContent: string
): Promise<T | null> {
  const { provider, model } = getBestProvider();

  if (provider === "fallback") {
    return null;
  }

  try {
    if (provider === "groq" || provider === "openai") {
      const apiKey =
        provider === "groq" ? process.env.GROQ_API_KEY : process.env.OPENAI_API_KEY;
      const baseURL =
        provider === "groq"
          ? "https://api.groq.com/openai/v1"
          : "https://api.openai.com/v1";

      const res = await fetch(`${baseURL}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: provider === "groq" ? "llama-3.3-70b-versatile" : model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userContent },
          ],
          temperature: 0.2,
          max_tokens: 4096,
          response_format: { type: "json_object" },
        }),
      });

      if (!res.ok) return null;
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content) return null;
      return JSON.parse(content) as T;
    }
  } catch {
    return null;
  }

  return null;
}
