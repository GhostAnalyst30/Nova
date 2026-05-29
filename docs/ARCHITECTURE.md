# Arquitectura YouthOS

## Visión

YouthOS funciona como **sistema operativo de crecimiento juvenil**: ecosistema IA + mentor digital + centro de oportunidades + grafos de talento.

```
┌─────────────────────────────────────────────────────────────┐
│                     Next.js App Router                       │
├──────────────┬──────────────┬──────────────┬────────────────┤
│  Marketing   │    Auth      │  App (shell) │  API Routes    │
│  Landing     │  login/reg   │  dashboard+  │  /api/ai/chat  │
│              │              │  modules     │  /api/opps     │
└──────┬───────┴──────┬───────┴──────┬───────┴────────┬───────┘
       │              │              │                │
       ▼              ▼              ▼                ▼
┌─────────────────────────────────────────────────────────────┐
│  Zustand (client state)  │  Supabase Client/Server (SSR)   │
└──────────────────────────┴──────────────────────────────────┘
       │                              │
       ▼                              ▼
┌──────────────┐              ┌───────────────────┐
│ React Flow   │              │ PostgreSQL + RLS  │
│ Framer Motion│              │ Auth + Embeddings │
└──────────────┘              └─────────┬─────────┘
                                        │
                                        ▼
                               ┌───────────────────┐
                               │ OpenAI API        │
                               │ Chat + Embeddings │
                               └───────────────────┘
```

## Estructura de carpetas

```
src/
├── app/
│   ├── page.tsx                 # Landing
│   ├── (auth)/                  # Login, registro
│   ├── (app)/                   # Shell con sidebar
│   ├── onboarding/              # Onboarding IA (sin sidebar)
│   └── api/                     # Edge + Route handlers
├── components/
│   ├── ui/                      # Design system
│   ├── landing/                 # Marketing
│   ├── mentor/                  # Chat IA
│   ├── opportunities/
│   ├── map/
│   ├── graph/
│   └── layout/
├── lib/                         # Supabase, OpenAI, utils
├── stores/                      # Zustand
├── types/                       # Database types
└── data/                        # Seed Cartagena
```

## Flujos principales

### 1. Onboarding inteligente

1. Usuario se registra (Supabase Auth)
2. Redirige a `/onboarding`
3. Chat con `ONBOARDING_SYSTEM_PROMPT` — una pregunta a la vez
4. Respuestas → `profiles` + `interests` + embedding del perfil
5. `onboarding_completed = true` → dashboard

### 2. Matching oportunidades

1. Perfil del usuario → embedding (OpenAI)
2. Oportunidades con `embedding` en PostgreSQL (pgvector)
3. `cosineSimilarity` o función SQL `match_opportunities`
4. Resultados en UI con % match y alertas por deadline

### 3. Mentor IA persistente

- Mensajes en `ai_conversations`
- Streaming vía `/api/ai/chat` (Edge Runtime)
- Contexto: perfil + últimas oportunidades + roadmap activo

## Seguridad

- **RLS** en todas las tablas sensibles
- Lectura pública: oportunidades activas, empleos, eventos
- Escritura: solo datos del `auth.uid()`
- API keys solo en servidor — nunca en cliente

## Escalabilidad

| Fase | Acción |
|------|--------|
| MVP | Seed data + demo user + APIs mock parcial |
| v1 | Supabase producción + ingestión oportunidades |
| v2 | Edge Functions para cron de convocatorias |
| v3 | Integración APIs empleo (LinkedIn, Indeed) |
| v4 | Voz, avatares, multimodal, AR |

## Preparación futura

La arquitectura modular permite añadir sin refactor mayor:

- `ai_conversations.type`: `voice`, `interview`
- Tabla `territorial_analytics` para análisis por barrio
- WebSockets para mapa en tiempo real
- Cola de trabajos (generación CV/PDF) vía Supabase Edge Functions
