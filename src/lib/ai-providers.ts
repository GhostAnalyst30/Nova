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
  if (type === "onboarding") {
    const responses = FALLBACK_RESPONSES.onboarding;
    const index = userMessage.length % responses.length;
    return responses[index];
  }

  const msg = userMessage.toLowerCase().trim();

  // Saludos
  if (/^(hola|buenas|buen[asoa]|hey|oye|saludos|qué tal|que tal|buenos días|buenas tardes)/.test(msg)) {
    return "¡Hola! Soy el mentor de inNOVA. Estoy acá para ayudarte a encontrar oportunidades en Cartagena. Contame: ¿buscás [becas](https://www.cartagena.gov.co/noticias/cartagena-abre-convocatoria-para-becas-cartagena-500-anos-una-inversion-superior-15-mil-millones), [empleo](https://www.eluniversal.com.co/cartagena/2026/05/14/mi-primera-chamba-2026-requisitos-y-vacantes-disponibles-en-cartagena/), [eventos](https://luma.com/cursor-2lpo) o [espacios de liderazgo](https://fundacionmisangre.org/escuela-de-liderazgo-para-jovenes-s2cities-cartagena-cohorte-ii/)?";
  }

  // Gracias
  if (/^gracias|muchas gracias|te agradezco/.test(msg)) {
    return "¡De nada! Recordá que en inNOVA podés explorar las oportunidades activas en el [mapa de Cartagena](/map), ver las conexiones en el [grafo neuronal](/graph) o chatear conmigo cuando quieras. ¿Hay algo más en lo que pueda ayudarte?";
  }

  // Quién eres / qué haces
  if (/qui[eé]n eres|qu[eé] eres|qu[eé] haces|para qu[eé] sirves|funcionas|puedes hacer/.test(msg)) {
    return "Soy el mentor IA de inNOVA, un ecosistema que conecta jóvenes de Cartagena con oportunidades reales. Puedo ayudarte a:\n• Encontrar [becas universitarias](https://www.cartagena.gov.co/noticias/cartagena-abre-convocatoria-para-becas-cartagena-500-anos-una-inversion-superior-15-mil-millones) (Becas 500 Años, UTB, ICETEX)\n• Descubrir [empleos y prácticas](https://www.eluniversal.com.co/cartagena/2026/05/14/mi-primera-chamba-2026-requisitos-y-vacantes-disponibles-en-cartagena/) (Mi Primera Chamba, Proyectarse)\n• Conectar con [espacios de liderazgo](https://www.globalshapers.org/hubs/cartagena) (Global Shapers, Mi Sangre)\n• Explorar [eventos y hackathons](https://luma.com/cursor-2lpo) en la ciudad\n\n¿Por dónde querés empezar?";
  }

  // Ayuda
  if (/ayud[aae]|necesito|puedes|quisiera|quiero|busc[oa]|me gustarí[ia]/.test(msg) && msg.length < 80) {
    return "¡Claro! Contame más específicamente qué estás buscando y te oriento:\n\n🎓 **Becas** — [Becas Cartagena 500 Años](https://www.cartagena.gov.co/noticias/cartagena-abre-convocatoria-para-becas-cartagena-500-anos-una-inversion-superior-15-mil-millones), [UTB](https://www.utb.edu.co/financiamiento-estudiantil/becas/), [ICETEX](https://web.icetex.gov.co/es/-/bicentenario-distrito-de-cartagena), [Los Libertadores](https://www.ulibertadores.edu.co/admision/becas-y-beneficios/)\n💼 **Empleo** — [Mi Primera Chamba](https://www.eluniversal.com.co/cartagena/2026/05/14/mi-primera-chamba-2026-requisitos-y-vacantes-disponibles-en-cartagena/) (Alcaldía), [Proyectarse](https://fundacionsantodomingo.org/noticias/proyectarse-impulsa-empleo-formacion-en-cartagena-megabarrio-bicentenario/) (FSD), [Más Empleo Juvenil](https://fundacionpromigas.org.co/mas-empleo-juvenil/) (Promigas)\n🚀 **Eventos** — [Cursor Hackathon](https://luma.com/cursor-2lpo), [Escuela Taller Etcar](https://caracol.com.co/2026/01/14/escuela-taller-de-cartagena-abre-convocatoria-gratuita-para-formar-jovenes-en-oficios-tecnicos/)\n🗳️ **Liderazgo** — [Escuela S2Cities](https://fundacionmisangre.org/escuela-de-liderazgo-para-jovenes-s2cities-cartagena-cohorte-ii/) (Mi Sangre), [Global Shapers](https://www.globalshapers.org/hubs/cartagena), [Juventud Líder](https://lanotaeconomica.com.co/movidas-empresarial/la-fundacion-puerto-de-cartagena-un-ano-de-impacto-transformador/)\n\n¿De cuál querés saber más?";
  }

  // Información personal del usuario
  if (/soy\s+(\w+)/.test(msg)) {
    const nombre = msg.match(/soy\s+(\w+)/)?.[1] || "";
    return `¡Mucho gusto, ${nombre}! Soy el mentor de inNOVA. Decime, ¿qué es lo que más te gustaría explorar hoy en Cartagena? Tengo info sobre [becas](https://www.cartagena.gov.co/noticias/cartagena-abre-convocatoria-para-becas-cartagena-500-anos-una-inversion-superior-15-mil-millones), [empleos](https://www.eluniversal.com.co/cartagena/2026/05/14/mi-primera-chamba-2026-requisitos-y-vacantes-disponibles-en-cartagena/), [liderazgo](https://fundacionmisangre.org/escuela-de-liderazgo-para-jovenes-s2cities-cartagena-cohorte-ii/) y [eventos](https://luma.com/cursor-2lpo) para jóvenes.`;
  }

  // Keywords temáticos
  if (/\b(beca|becas|becario|matrícula|financiamiento|icfes|saber 11|pregrado|universitario)\b/.test(msg)) {
    return "🎓 **Becas activas en Cartagena:**\n\n• **[Becas Cartagena 500 Años](https://www.cartagena.gov.co/noticias/cartagena-abre-convocatoria-para-becas-cartagena-500-anos-una-inversion-superior-15-mil-millones)** (Alcaldía) — 850 cupos, 100% matrícula, estratos 1-3. Convocatoria permanente.\n• **[Becas Vive Bien](https://lanotaeconomica.com.co/movidas-empresarial/la-fundacion-puerto-de-cartagena-un-ano-de-impacto-transformador/)** (Fundación Puerto de Cartagena) — 80 jóvenes, 95% matrícula + acompañamiento.\n• **[Premio Liderazgo Caribe](https://www.utb.edu.co/financiamiento-estudiantil/becas/)** (UTB) — Hasta 98% de matrícula.\n• **[Becas Los Libertadores](https://www.ulibertadores.edu.co/admision/becas-y-beneficios/)** — Hasta 50% de matrícula en sede Cartagena.\n• **[Fondo Bicentenario](https://web.icetex.gov.co/es/-/bicentenario-distrito-de-cartagena)** (ICETEX) — Crédito 100% condonable.\n• **[Becas SUMA](https://www.utb.edu.co/financiamiento-estudiantil/becas/)** (UTB) — Mujeres en ingeniería y ciencias.\n\n¿Querés saber los requisitos de alguna en particular?";
  }

  if (/\b(trabajo|empleo|práctic|chamba|trabajar|vacante|empleador|cv|hoja de vida|curri|pasant|sueldo|salario)\b/.test(msg)) {
    return "💼 **Oportunidades de empleo y formación en Cartagena:**\n\n• **[Mi Primera Chamba](https://www.eluniversal.com.co/cartagena/2026/05/14/mi-primera-chamba-2026-requisitos-y-vacantes-disponibles-en-cartagena/)** (Alcaldía) — 250 plazas, 18-28 años, auxilio económico + ARL + transporte + alimentación.\n• **[Proyectarse](https://fundacionsantodomingo.org/noticias/proyectarse-impulsa-empleo-formacion-en-cartagena-megabarrio-bicentenario/)** (Fundación Santo Domingo) — 3000+ empleos gestionados, formación gratuita.\n• **[Más Empleo Juvenil](https://fundacionpromigas.org.co/mas-empleo-juvenil/)** (Fundación Promigas) — Formación técnica + conexión laboral.\n• **[Escuela Taller Etcar](https://caracol.com.co/2026/01/14/escuela-taller-de-cartagena-abre-convocatoria-gratuita-para-formar-jovenes-en-oficios-tecnicos/)** — Formación técnica gratuita en oficios (albañilería, carpintería, cocina).\n• **[Preuniversitario ADOMI](https://colombiavisible.com/preuniversitario-gratuito-cerrar-brecha-educativa-cartagena/)** — Curso PreICFES gratuito con materiales incluidos.\n\n¿Buscás prácticas profesionales, primer empleo o formación técnica?";
  }

  if (/\b(evento|hackathon|taller|foro|encuentro|conferencia|seminario|coworking|bootcamp|genius|cursor)\b/.test(msg)) {
    return "🚀 **Eventos activos en Cartagena:**\n\n• **[Cursor Hackathon](https://luma.com/cursor-2lpo)** (Genius Fest) — Palacio de la Proclamación, 3 horas de construcción intensiva.\n• **[Escuela de Liderazgo S2Cities](https://fundacionmisangre.org/escuela-de-liderazgo-para-jovenes-s2cities-cartagena-cohorte-ii/)** (Fundación Mi Sangre) — Bootcamp + 14 sesiones, cofinanciación hasta $1.500.000.\n• **[Voces de la Cartageneidad](https://cartagenaenlinea.com/la-escuela-de-gobierno-y-liderazgo-abre-convocatoria-para-el-segundo-curso-concurso-de-historia-y-oratoria-voces-de-la-cartageneidad-2026/)** — Concurso de poesía, cuento y discurso para estudiantes.\n• **[Coworking El Cogito](https://www.google.com/maps/search/El+Cogito+Getsemaní+Cartagena/)** (Getsemaní) — Espacio de trabajo colaborativo.\n\n¿Te gustaría participar en algún evento?";
  }

  if (/\b(liderazgo|líder|lider|lidera|liderar|participación|ciudadana|voluntariado|comunitari|organización social|impacto)\b/.test(msg)) {
    return "🗳️ **Espacios de liderazgo en Cartagena:**\n\n• **[Escuela de Liderazgo S2Cities](https://fundacionmisangre.org/escuela-de-liderazgo-para-jovenes-s2cities-cartagena-cohorte-ii/)** (Fundación Mi Sangre) — 40 jóvenes, 18-28 años, formación + cofinanciación.\n• **[Global Shapers Cartagena](https://www.globalshapers.org/hubs/cartagena)** — Hub del Foro Económico Mundial, red global de líderes.\n• **[Juventud Líder](https://lanotaeconomica.com.co/movidas-empresarial/la-fundacion-puerto-de-cartagena-un-ano-de-impacto-transformador/)** (Fundación Puerto de Cartagena) — Formación en ODS y liderazgo comunitario.\n• **Mesa de Participación Juvenil Distrital** — Espacio de incidencia política. Consultá en [Alcaldía de Cartagena](https://www.cartagena.gov.co).\n\n¿Querés sumarte a alguna de estas iniciativas?";
  }

  if (/\b(universidad|universitario|estudio|carrera|facultad|programa académico|técnico|tecnólogo|profesional)\b/.test(msg)) {
    return "📚 **Universidades aliadas en Cartagena (17 IES):**\n\n• **[UTB](https://www.utb.edu.co)** (Manga) — Becas, liderazgo, ingenierías\n• **[Universidad de Cartagena](https://www.unicartagena.edu.co)** (Centro) — 45 programas\n• **[Uniminuto](https://www.uniminuto.edu)** (Centro) — 22 programas\n• **[UNAD](https://www.unad.edu.co)** (Centro) — 25 programas a distancia\n• **[Tecnológico Comfenalco](https://www.tecnologicocomfenalco.edu.co)** (Centro) — Formación técnica y tecnológica\n• **[San Buenaventura](https://www.usbctg.edu.co)** (Manga) — 20 programas\n• **[Los Libertadores](https://www.ulibertadores.edu.co)** (Centro) — Becas hasta 50%\n\nMuchas tienen convenios con ICETEX y becas propias. ¿Cuál te interesa?";
  }

  // Default: generar respuesta que haga eco del mensaje del usuario
  const palabras = userMessage.split(/\s+/).filter((w) => w.length > 4);
  const tema = palabras.length > 0 ? palabras.slice(0, 2).join(" y ") : "oportunidades";
  return `Entiendo que te interesa **${tema}**. En Cartagena hay un ecosistema juvenil muy activo. Te recomiendo:\n\n• Explorar las [**becas** disponibles](https://www.cartagena.gov.co/noticias/cartagena-abre-convocatoria-para-becas-cartagena-500-anos-una-inversion-superior-15-mil-millones) (Becas 500 Años, UTB, ICETEX)\n• Revisar los [**empleos** activos](https://www.eluniversal.com.co/cartagena/2026/05/14/mi-primera-chamba-2026-requisitos-y-vacantes-disponibles-en-cartagena/) (Mi Primera Chamba, Proyectarse)\n• Conectar con [espacios de **liderazgo**](https://fundacionmisangre.org/escuela-de-liderazgo-para-jovenes-s2cities-cartagena-cohorte-ii/) (Global Shapers, Mi Sangre)\n• Participar en [**eventos**](https://luma.com/cursor-2lpo) como el Cursor Hackathon\n\n¿Sobre cuál de estos querés más detalles?`;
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
