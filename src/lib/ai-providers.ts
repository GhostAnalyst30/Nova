type ProviderName = "openrouter" | "groq" | "openai" | "huggingface" | "fallback";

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

const OPENROUTER_MODELS = [
  "openrouter/free",
  "deepseek/deepseek-v4-flash:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "mistralai/mistral-small-24b-instruct:free",
  "qwen/qwen-3-235b:free",
];

const PROVIDERS: ProviderConfig[] = [
  {
    name: "openrouter",
    priority: 1,
    available: () => !!process.env.OPENROUTER_API_KEY,
  },
  {
    name: "groq",
    priority: 2,
    available: () => !!process.env.GROQ_API_KEY,
  },
  {
    name: "huggingface",
    priority: 3,
    available: () => !!process.env.HUGGINGFACE_API_KEY,
  },
  {
    name: "openai",
    priority: 4,
    available: () => !!process.env.OPENAI_API_KEY,
  },
  {
    name: "fallback",
    priority: 5,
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
    case "openrouter":
      return "openrouter/free";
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

async function* streamOpenRouterCompatible(
  baseURL: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ChatMessage[],
  extraHeaders: Record<string, string> = {}
): AsyncGenerator<string> {
  const res = await fetch(`${baseURL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...extraHeaders,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      stream: true,
      temperature: 0.7,
      max_tokens: 2048,
    }),
  });

  if (!res.ok) return;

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

async function* tryOpenRouterChain(
  systemPrompt: string,
  messages: ChatMessage[],
  modelChain: string[]
) {
  const apiKey = process.env.OPENROUTER_API_KEY!;
  const baseURL = "https://openrouter.ai/api/v1";

  for (const model of modelChain) {
    const gen = streamOpenRouterCompatible(baseURL, apiKey, model, systemPrompt, messages, {
      "HTTP-Referer": "https://inNOVA.vercel.app",
      "X-Title": "inNOVA",
    });

    const first = await gen.next();
    if (!first.done && first.value) {
      yield first.value;
      yield* gen;
      return;
    }
  }
}

export async function* streamFromAI(
  systemPrompt: string,
  messages: ChatMessage[],
  type: string = "mentor"
): AsyncGenerator<string> {
  const { provider, model } = getBestProvider();

  switch (provider) {
    case "openrouter": {
      const gen = tryOpenRouterChain(systemPrompt, messages, OPENROUTER_MODELS);
      let emitted = false;
      for await (const chunk of gen) {
        emitted = true;
        yield chunk;
      }
      if (!emitted) yield* streamFallback(messages, type);
      break;
    }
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

  const gen = streamOpenRouterCompatible(
    "https://api.groq.com/openai/v1",
    apiKey,
    model,
    systemPrompt,
    messages
  );

  for await (const chunk of gen) {
    yield chunk;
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

  const gen = streamOpenRouterCompatible(
    "https://api.openai.com/v1",
    apiKey,
    model,
    systemPrompt,
    messages
  );

  for await (const chunk of gen) {
    yield chunk;
  }
}

const FALLBACK_RESPONSES: Record<string, string[]> = {
  mentor: [
    "¡Qué interesante! Cuéntame más sobre lo que te apasiona y puedo ayudarte a encontrar oportunidades en Cartagena que se alineen con tus intereses. 💡",
    "En Cartagena hay muchas oportunidades para jóvenes como vos. ¿Has explorado las becas de Jovesolides o los espacios de liderazgo de Global Shapers?",
    "inNOVA te conecta con convocatorias reales en Cartagena: Becas Cartagena 500 Años (Alcaldía), Fundación Puerto de Cartagena, Proyectarse de Fundación Santo Domingo, y más. ¿Qué área te interesa?",
    "¡Excelente pregunta! En Cartagena hay programas como Mi Primera Chamba (Alcaldía), la Escuela Taller Etcar, la Escuela de Liderazgo S2Cities de Fundación Mi Sangre, y el programa Más Empleo Juvenil de Fundación Promigas.",
    "¿Sabías que la UTB ofrece becas como Vamos Pa'lante, Premio Liderazgo Caribe y Becas SUMA para mujeres ingenieras? Además del Fondo Educativo Cartagena 500 Años con 850 becas universitarias.",
    "Estoy acá para ayudarte a descubrir tu camino. Contame sobre tus habilidades y sueños, y juntos encontremos las mejores oportunidades cerca de tu barrio en Cartagena. 🚀",
  ],
  onboarding: [
    "¡Hola! Soy tu guía en inNOVA. Para conocerte mejor, cuéntame: ¿qué es lo que más te apasiona hacer? Puede ser estudiar, crear, liderar, programar... lo que sea que te emocione.",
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
      "🎓 Hay becas reales en Cartagena: Becas Cartagena 500 Años (Alcaldía, 850 cupos, 100% matrícula), Becas Vive Bien (Fundación Puerto de Cartagena), y Becas Los Libertadores (hasta 50%). También la UTB tiene Vamos Pa'lante, Premio Liderazgo Caribe y Becas SUMA para mujeres. ¿Te interesa alguna?";
  } else if (userMessage.toLowerCase().includes("trabajo") || userMessage.toLowerCase().includes("empleo")) {
    response =
      "💼 En Cartagena hay programas activos: Mi Primera Chamba (Alcaldía, 250 plazas, 18-28 años, miprimerachamba.gov.co), Más Empleo Juvenil (Fundación Promigas), y Proyectarse (Fundación Santo Domingo, 3000+ empleos gestionados). ¿Buscas prácticas, primer empleo o formación?";
  } else if (userMessage.toLowerCase().includes("evento") || userMessage.toLowerCase().includes("hackathon")) {
    response =
      "🚀 ¡Eventos en Cartagena! El Hackathon Genius Fest 2026 en Manga, la Escuela de Liderazgo S2Cities (Fundación Mi Sangre), y Voces de la Cartageneidad (Escuela de Gobierno). ¿Te gustaría participar en alguno?";
  } else if (userMessage.toLowerCase().includes("liderazgo") || userMessage.toLowerCase().includes("participación")) {
    response =
      "🗳️ Espacios de liderazgo en Cartagena: Escuela de Liderazgo S2Cities (Fundación Mi Sangre, 40 jóvenes, 18-28 años), Global Shapers Cartagena, Juventud Líder (Fundación Puerto de Cartagena), y la Mesa de Participación Juvenil Distrital. ¿Querés sumarte?";
  } else if (userMessage.toLowerCase().includes("universidad") || userMessage.toLowerCase().includes("estudio")) {
    response =
      "📚 Universidades aliadas en Cartagena: UTB, Universidad de Cartagena, Uniminuto, Unicolombo, Tecnológico Comfenalco, Unitecnar, UNAD, San Buenaventura, Rafael Núñez, Los Libertadores, y más. Muchas tienen becas y descuentos. ¿Cuál te interesa?";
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
    await new Promise((r) => setTimeout(r, 12));
  }
  // Ensure stream ends with newline to flush
  yield "\n";
}

export function getProviderStatus(): {
  openrouter: boolean;
  groq: boolean;
  huggingface: boolean;
  openai: boolean;
  active: ProviderName;
} {
  return {
    openrouter: !!process.env.OPENROUTER_API_KEY,
    groq: !!process.env.GROQ_API_KEY,
    huggingface: !!process.env.HUGGINGFACE_API_KEY,
    openai: !!process.env.OPENAI_API_KEY,
    active: getBestProvider().provider,
  };
}

export async function completeJSON<T>(
  systemPrompt: string,
  userContent: string
): Promise<T | null> {
  const { provider, model } = getBestProvider();

  if (provider === "fallback") return null;

  try {
    const configs: Record<string, { baseURL: string; key: string }> = {};
    const openrouterKey = process.env.OPENROUTER_API_KEY;
    if (openrouterKey) configs.openrouter = { baseURL: "https://openrouter.ai/api/v1", key: openrouterKey };

    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) configs.groq = { baseURL: "https://api.groq.com/openai/v1", key: groqKey };

    const openaiKey = process.env.OPENAI_API_KEY;
    if (openaiKey) configs.openai = { baseURL: "https://api.openai.com/v1", key: openaiKey };

    const providerKeys = Object.keys(configs) as (keyof typeof configs)[];
    const modelMap: Record<string, string> = {
      openrouter: "openrouter/free",
      groq: "llama-3.3-70b-versatile",
      openai: model,
    };

    for (const pk of providerKeys) {
      const { baseURL, key } = configs[pk];
      try {
        const res = await fetch(`${baseURL}/chat/completions`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
            ...(pk === "openrouter"
              ? { "HTTP-Referer": "https://inNOVA.vercel.app", "X-Title": "inNOVA" }
              : {}),
          },
          body: JSON.stringify({
            model: modelMap[pk],
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userContent },
            ],
            temperature: 0.2,
            max_tokens: 4096,
            response_format: { type: "json_object" },
          }),
        });

        if (!res.ok) continue;
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = data.choices?.[0]?.message?.content;
        if (!content) continue;
        return JSON.parse(content) as T;
      } catch {
        continue;
      }
    }
  } catch {
    return null;
  }

  return null;
}
