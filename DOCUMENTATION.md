# inNOVA — Documentación

Plataforma web que conecta jóvenes de **Cartagena de Indias** con oportunidades reales de educación, empleo, liderazgo y desarrollo personal usando inteligencia artificial, visualización de grafos neuronales y mapas interactivos.

---

## Arquitectura

```
┌──────────────────────────────────────────────┐
│           Next.js 16 (App Router)              │
│  React 19 + TypeScript + Turbopack             │
│  Route Groups: (app), (auth), (root)           │
├──────────────────────────────────────────────┤
│  Estado: Zustand (localStorage persist)        │
│  UI: futuristic-ui + shadcn/ui + Tailwind 4    │
│  Animaciones: animejs v4 + framer-motion       │
│  Grafos: @xyflow/react v12 (React Flow)        │
├──────────────────────────────────────────────┤
│  AI Chat: OpenRouter → Groq → HF →            │
│  OpenAI → Fallback local (sin API key)         │
│  Web Search: DuckDuckGo + Serper (opcional)    │
├──────────────────────────────────────────────┤
│  Datos: 22 oportunidades reales,               │
│  17 universidades, 10 fundaciones,             │
│  8 zonas de Cartagena, todo hardcodeado        │
├──────────────────────────────────────────────┤
│  Base de datos: Supabase (esquema listo,       │
│  NO conectado — pendiente configuración)       │
└──────────────────────────────────────────────┘
```

## Stack técnico

| Capa           | Tecnología                                  |
| -------------- | ------------------------------------------- |
| Framework      | Next.js 16.2.6 + React 19                   |
| Lenguaje       | TypeScript 5.x                              |
| Estilos        | Tailwind CSS 4 + CSS Modules                |
| Animaciones    | animejs v4 (scroll/timeline), framer-motion |
| Grafos         | @xyflow/react v12 (React Flow)              |
| UI Kit         | futuristic-ui + shadcn/ui                   |
| Estado         | Zustand con persistencia en localStorage    |
| AI             | Multi-provider (OpenRouter, Groq, HF, etc)  |
| Web Search     | DuckDuckGo (gratis) / Serper (API key)      |
| Base de datos  | Supabase PostgreSQL + pgvector (NO activo)  |
| Autenticación  | Supabase Auth (NO activo — demo user fijo)  |
| Build          | Turbopack                                   |

## Frontend — Cómo funciona

### Routing (Next.js 16 App Router)

```
src/app/
├── layout.tsx              # Root layout (fuentes Geist, tema oscuro)
├── page.tsx                # Landing page pública
├── (auth)/
│   ├── login/page.tsx      # Login (formulario, NO conectado a Supabase)
│   └── register/page.tsx   # Registro (formulario, NO conectado)
├── (app)/
│   ├── layout.tsx          # App shell: sidebar + main + demo user hardcodeado
│   ├── dashboard/page.tsx  # Dashboard principal
│   ├── opportunities/page.tsx   # Catálogo de oportunidades (trabaja)
│   ├── graph/page.tsx      # Grafo neuronal (trabaja)
│   ├── map/page.tsx        # Mapa interactivo (trabaja)
│   ├── mentor/page.tsx     # AI Mentor chat (trabaja)
│   ├── jobs/page.tsx       # Empleo y formación (usa datos reales)
│   ├── roadmaps/page.tsx   # Rutas profesionales (usa datos reales)
│   ├── cv/page.tsx         # Generador CV (UI parcial)
│   ├── presentations/page.tsx   # Presentaciones (UI parcial)
│   └── social/page.tsx     # Red social (usa datos reales)
├── onboarding/page.tsx     # Onboarding guiado
└── api/
    ├── ai/chat/route.ts         # POST - Chat IA streaming
    └── opportunities/
        ├── route.ts             # GET - Ops (deprecated)
        └── discover/route.ts    # POST/GET - Web search + AI extraction
```

### Layouts

- **RootLayout**: Inyecta fuente Geist, setea clase `dark`, estructura `min-h-full flex flex-col`
- **AppLayout** (`(app)/layout.tsx`): "use client", renderiza `<AppSidebar>` + `<main>`. En `useEffect` hardcodea un usuario demo en la store Zustand. **No hay autenticación real** — todos los usuarios son "Explorador inNOVA".
- **Auth pages**: No tienen layout compartido (cada una es independiente)

### Estado (Zustand)

**`useAppStore`** (persistido en localStorage como `inNOVA-app`):
- `user`: `UserSession | null` — id, name, level, xp, streak_days, onboardingCompleted
- `userProfile`: `UserMatchProfile` — interests, neighborhood, passions, leadership_style, work_preference
- `sidebarOpen`, `mentorPanelOpen`: estados UI booleanos
- Acciones: `setUser`, `setUserProfile`, `setSidebarOpen`, `setMentorPanelOpen`, `addXp`

**`useMentorStore`** (no persistido):
- `messages`: historial del chat (empieza con mensaje de bienvenida)
- `isStreaming`: boolean
- Acciones: `addMessage`, `updateLastAssistant`, `setStreaming`, `clearMessages`

### Flujo de datos

```
┌──────────────────┐      ┌─────────────────────┐
│  seed-opportunities.ts  │  ← Datos estáticos  │
│  (22 ops, 17 uni,      │    hardcodeados       │
│   10 fund, 8 zonas)    │                      │
└────────┬─────────┘      └─────────────────────┘
         │ import
         ▼
┌──────────────────┐      ┌─────────────────────┐
│  Páginas:         │      │  API Routes          │
│  opportunities ✓  │      │  /api/ai/chat ✓      │
│  graph ✓          │      │  /api/ops/discover ✓ │
│  map ✓            │      └─────────────────────┘
│  jobs ✓           │               │
│  roadmaps ✓       │      Web Search (DuckDuckGo/
│  social ✓         │      Serper) + AI extraction
│  cv (parcial)     │               │
│  presentations    │         Ops externas
│   (parcial)       │
└──────────────────┘
```

### UI Components

- `src/components/ui/`: button, card, badge, input, progress (shadcn-style)
- `src/components/layout/`: app-sidebar (navegación lateral)
- `src/components/mentor/`: mentor-chat (chat con IA streaming)
- `src/components/opportunities/`: opportunity-card, opportunities-explorer
- `src/components/map/`: opportunity-city-map, talent-map
- `src/components/graph/`: pathway-graph, skill-graph, neural-edge
- `src/components/onboarding/`: profile-quick-setup
- `src/components/landing/`: 8 componentes de la landing page

## Base de datos — Estado actual

### Supabase: Configurado pero NO conectado

| Aspecto            | Estado                               |
| ------------------ | ------------------------------------ |
| Esquema SQL        | ✅ Listo (17 tablas, RLS, pgvector) |
| Cliente            | ✅ Instalado (@supabase/supabase-js, @supabase/ssr) |
| Archivos client    | ✅ `src/lib/supabase/client.ts`      |
| Archivos server    | ✅ `src/lib/supabase/server.ts`      |
| Middleware auth     | ✅ `src/middleware.ts` (inactivo)    |
| .env.local         | ❌ Placeholder — Sin proyecto real   |
| Datos migrados     | ❌ No hay datos en DB                |
| Conexión activa    | ❌ **NINGUNA**                       |

### ¿Para qué sirve la base de datos?

La base de datos está diseñada para:

1. **Persistir usuarios reales** (login/registro con Supabase Auth)
2. **Guardar perfiles** de jóvenes cartageneros con sus intereses, habilidades, barrio
3. **Almacenar oportunidades** (en lugar de tenerlas hardcodeadas en seed-opportunities.ts)
4. **Historial de chats** con el AI Mentor para seguimiento personalizado
5. **Gamificación**: XP, nivel, logros, rachas persistentes entre sesiones
6. **Matches**: guardar la puntuación de compatibilidad entre perfil y oportunidades
7. **Red social**: conexiones entre usuarios, mensajes, recomendaciones
8. **Embeddings vectoriales** (pgvector): búsqueda semántica de oportunidades por similitud

### ¿Recolecta información externa?

**No.** inNOVA no tiene crawlers ni scrapers automáticos. La información externa llega por dos vías:

| Vía | Cómo funciona | API Key necesaria |
| --- | ------------- | ----------------- |
| **Web Search** (`/api/opportunities/discover`) | Busca en DuckDuckGo (gratis) o Serper resultados sobre oportunidades juveniles. Luego usa IA para extraer datos estructurados. | Serper: opcional. DuckDuckGo: gratis sin key |
| **Datos hardcodeados** (`seed-opportunities.ts`) | Recopilación manual de fuentes oficiales (Alcaldía, ICETEX, fundaciones, universidades, El Universal). | Ninguna |

### Esquema de la base de datos

El archivo `supabase/migrations/001_initial_schema.sql` define **17 tablas**:

| Tabla | Propósito |
| ----- | --------- |
| `profiles` | Perfiles de usuario (nombre, nivel, XP, barrio) |
| `skills` | Catálogo de habilidades |
| `user_skills` | Habilidades de cada usuario |
| `interests` | Intereses del usuario |
| `opportunities` | Oportunidades (becas, empleos, eventos) |
| `jobs` | Vacantes laborales |
| `leadership_spaces` | Espacios de liderazgo |
| `coworkings` | Coworkings |
| `startups` | Startups |
| `events` | Eventos |
| `youth_participation_spaces` | Espacios de participación juvenil |
| `projects` | Proyectos de usuario |
| `roadmaps` | Roadmaps profesionales |
| `resumes` | CVs generados |
| `presentations` | Presentaciones generadas |
| `ai_conversations` | Conversaciones con AI Mentor |
| `matches` | Puntuaciones de match perfil-oportunidad |
| `social_connections` | Conexiones entre usuarios |
| `gamification` | Puntos, logros, rachas |
| `achievements` | Definición de logros |

Incluye:
- Extensiones: `uuid-ossp`, `vector` (pgvector para embeddings)
- Row Level Security (RLS) en todas las tablas
- Triggers `updated_at` automáticos
- Trigger de auto-creación de perfil al registrarse
- Índices en city, type, deadline, score
- Comentarios/documentación en cada tabla

### Cómo activar la base de datos (paso a paso)

#### 1. Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta (o inicia sesión)
2. Clica **"New project"**
3. Elige una organización, pon nombre (ej: `inNOVA`), y configura la contraseña de la base de datos
4. Selecciona la región más cercana a Cartagena (ej: **South America (Sao Paulo)**)
5. Espera ~2 minutos a que se provisione el proyecto

#### 2. Configurar variables de entorno

Copia estos valores de la página **Settings → API** de tu proyecto Supabase:

```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### 3. Migrar el esquema de base de datos

**Opción A — SQL Editor (recomendado si no tienes Supabase CLI):**
1. En tu proyecto Supabase, ve a **SQL Editor**
2. Abre `supabase/migrations/001_initial_schema.sql`
3. Copia todo el contenido y pégalo en el SQL Editor
4. Clica **"Run"**

**Opción B — Supabase CLI (si tienes instalada la CLI):**
```bash
supabase link --project-ref tu-project-ref
supabase db push
```

#### 4. Verificar que todo está bien

Corre el build local para confirmar que las variables de entorno se cargan:
```bash
npm run dev
```

Si ves mensajes de conexión exitosa en la terminal o puedes registrar un usuario, está funcionando.

#### 5. Conectar Supabase Auth en login/register

Los archivos que necesitas modificar:

| Archivo | Cambio necesario |
| ------- | ---------------- |
| `src/middleware.ts` | Ya está listo — solo necesita las variables de entorno reales |
| `src/app/(auth)/login/page.tsx` | Reemplazar `router.push("/onboarding")` por `supabase.auth.signInWithPassword()` |
| `src/app/(auth)/register/page.tsx` | Reemplazar `router.push("/onboarding")` por `supabase.auth.signUp()` |
| `src/app/(app)/layout.tsx` | Eliminar el `setUser` hardcodeado y usar `supabase.auth.getUser()` |

Ejemplo de login real:
```tsx
import { createBrowserClient } from "@/lib/supabase/client";

const supabase = createBrowserClient();
const { error } = await supabase.auth.signInWithPassword({
  email: "usuario@email.com",
  password: "********",
});
if (!error) router.push("/dashboard");
```

#### 6. (Opcional) Migrar datos hardcodeados a la DB

Los datos actuales en `src/data/seed-opportunities.ts` están hardcodeados. Para moverlos a Supabase:

1. Crea un script de seed en `supabase/seed.sql` con los INSERT de las 22 oportunidades, 17 universidades y 10 fundaciones
2. Ejecútalo en el SQL Editor
3. Modifica las páginas para que hagan `select()` desde Supabase en vez de importar el archivo TS

Ejemplo:
```tsx
import { createBrowserClient } from "@/lib/supabase/client";

const supabase = createBrowserClient();
const { data: becas } = await supabase
  .from("opportunities")
  .select("*")
  .eq("type", "beca")
  .order("deadline", { ascending: true });
```

#### 7. (Opcional) Activar búsqueda semántica con pgvector

La extensión `pgvector` ya está incluida en el esquema. Para usarla:

1. Genera embeddings de las oportunidades usando la API de OpenAI (`text-embedding-3-small`)
2. Almacena el vector en el campo `embedding` de cada oportunidad
3. Busca por similitud:
```sql
SELECT * FROM opportunities
ORDER BY embedding <=> '[0.01, 0.02, ...]'  -- vector del perfil del usuario
LIMIT 10;
```

#### Resumen de comandos útiles

```bash
# Ver el estado de la migración
npm run dev  # y revisa que no haya errores de conexión

# Si usas Supabase CLI
supabase status        # Ver estado del proyecto local
supabase db push       # Empujar migraciones
supabase db pull       # Traer cambios de la DB remota
```

## Rutas principales

| Ruta               | Estado    | Descripción                                                     |
| ------------------ | --------- | --------------------------------------------------------------- |
| `/`                | ✅        | Landing page con partículas, hero, stats, testimonios           |
| `/oportunidades`   | ✅        | Catálogo de 22 oportunidades reales con filtros y tarjetas      |
| `/grafo`           | ✅        | Grafo neuronal con conexiones animadas y pulsos                 |
| `/mapa`            | ✅        | Mapa Cartagena: esquemático + Google Maps embed interactivo     |
| `/mentor`          | ✅        | Chat IA multi-proveedor (funciona sin API key)                  |
| `/dashboard`       | ✅        | Dashboard con stats, mapa, top oportunidades                    |
| `/empleos`         | ✅        | Empleo y formación con datos reales                             |
| `/rutas`           | ✅        | Roadmaps paso a paso conectados a oportunidades                 |
| `/social`          | ✅        | Red social con fundaciones y comunidades reales                 |
| `/cv`              | ⚠️        | Generador de CV (UI lista, espera API key para IA real)        |
| `/presentaciones`  | ⚠️        | Generador de presentaciones (UI lista, espera API key)          |
| `/login`           | ❌        | Login form (no conectado a Supabase Auth)                       |
| `/register`        | ❌        | Register form (no conectado a Supabase Auth)                    |

## Fuentes de datos

inNOVA incluye datos verificados de:

- **Alcaldía Mayor de Cartagena** — Becas 500 Años, Mi Primera Chamba
- **Fundación Santo Domingo** — Proyectarse, becas y empleo
- **Fundación Puerto de Cartagena** — Becas Vive Bien
- **Fundación Promigas** — Más Empleo Juvenil
- **Fundación Mi Sangre** — Escuela de Liderazgo S2Cities
- **UTB** — Becas Premio Liderazgo, fondo de sostenimiento
- **ICETEX** — Fondo Bicentenario Cartagena
- **Los Libertadores** — Becas Cartagena (hasta 50%)
- **Global Shapers Cartagena** — Foro Económico Mundial
- **Escuela Taller Cartagena** — Formación técnica gratuita
- **Cursor Hackathon / Genius Fest 2026** — Evento en Palacio de la Proclamación
- **17 universidades** con presencia en Cartagena
- **10 fundaciones** activas en la ciudad

## Mapa interactivo

- **Vista esquemática**: 8 zonas (Centro, Manga, Getsemaní, Bocagrande, Castillo Grande, San Diego, Bicentenario, Pie de la Popa) con nodos de universidades y oportunidades
- **Vista Google Maps**: Embed interactivo con controles de zoom, capa nocturna (filtro invertido)
- Al hacer clic en una zona, se abre un panel con las oportunidades disponibles
- Botón "Abrir en Google Maps" para navegación externa
- Estadísticas en tiempo real: universidades, oportunidades, fundaciones, zonas

## Grafo neuronal

- **Nodo central**: perfil del usuario
- **Nodos de pasiones y habilidades**: conectados al perfil
- **Nodos de oportunidades**: conectados a habilidades/pasiones → zonas geográficas
- **Aristas neuronales**: arcos con gradientes SVG + pulsos de luz animados (partículas viajando)
- **Botones de clúster**: filtran conexiones por tipo (Becas, Empleos, Eventos, Liderazgo, Habilidades)
- **Ciclo automático**: cada 6s se ilumina un clúster aleatorio
- **Minimapa** con codificación por colores

## AI Mentor — Multi-proveedor

Cadena de proveedores con failover automático:

1. **OpenRouter/free** (DeepSeek V4 Flash, Meta-Llama 3.3 70B, Mistral Small 24B) — recomendado, gratis con registro
2. **Groq** (Llama 3.3 70B) — gratis, sin key necesaria para rate limit bajo
3. **HuggingFace** (Mistral 7B, Llama 3.1 8B) — gratis con key
4. **OpenAI** (GPT-4o mini) — requiere key de pago
5. **Fallback local** — responde sin API key con datos contextuales de Cartagena (funciona 100% del tiempo)

Configuración en `.env`:
```env
OPENROUTER_API_KEY=sk-or-v1-...   # Recomendada
GROQ_API_KEY=gsk_...               # Opcional
HUGGINGFACE_API_KEY=hf_...         # Opcional
OPENAI_API_KEY=sk-proj-...         # Opcional (pago)
```

Sin ninguna API key configurada, el chat funciona con el fallback local respondiendo con datos de oportunidades reales de Cartagena.

## Oportunidades

22 oportunidades reales organizadas en 4 categorías:

### Becas (7)
Becas Cartagena 500 Años, UTB Premio Liderazgo, UTB sostenimiento, Los Libertadores (50%), Vive Bien (FPC, 95%), ICETEX Bicentenario, EAN Jóvenes Líderes Caribe

### Empleo (5)
Mi Primera Chamba, Proyectarse (FSD, 3000+ empleos), Más Empleo Juvenil (Promigas), Preuniversitario Gratuito (colombiavisible.com), Escuela Taller Cartagena

### Liderazgo (5)
Escuela de Liderazgo S2Cities, Global Shapers Cartagena (WEF), Jóvenes Líderes Caribe (EAN), Voluntariado Juvenil Cartagena, Mesa de Juventud Distrital

### Eventos (5)
Cursor Hackathon (Genius Fest), Innovación Cívica, Coworking El Cogito, Noche de Oportunidades

## Variables de entorno

| Variable              | Requerida | Proveedor                          |
| --------------------- | --------- | ---------------------------------- |
| `OPENROUTER_API_KEY`  | No*       | openrouter.ai/keys (gratis, recomendada) |
| `GROQ_API_KEY`        | No        | console.groq.com/keys              |
| `HUGGINGFACE_API_KEY` | No        | huggingface.co/settings/tokens     |
| `OPENAI_API_KEY`      | No        | platform.openai.com/api-keys       |
| `SERPER_API_KEY`      | No        | serper.dev (búsqueda web)          |
| `NEXT_PUBLIC_SUPABASE_URL` | No   | Pendiente configuración            |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Pendiente configuración          |

*Sin ninguna key, el chat funciona con fallback local y la búsqueda usa DuckDuckGo gratis.

## Comandos

```bash
npm run dev        # Desarrollo (Turbopack)
npm run build      # Build de producción
npm run lint       # ESLint + TypeScript check
npm run start      # Servir build
```

## Creditos

Datos recopilados de fuentes oficiales de la Alcaldía de Cartagena, ICETEX, fundaciones locales, universidades y medios regionales (El Universal, La Nota Económica, Caracol Radio, Colombia Visible, Eventario, Luma).

---

*inNOVA — Conectando el talento joven de Cartagena con su futuro.*
