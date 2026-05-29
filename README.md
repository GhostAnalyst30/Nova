# YouthOS

**Ecosistema inteligente para juventudes** — plataforma web futurista impulsada por IA enfocada en liderazgo, participación ciudadana, empleabilidad y crecimiento profesional.

> ¿Cómo organizar y comunicar oportunidades, convocatorias y mesas de participación juvenil para que más jóvenes se vinculen e incidan en sus territorios?

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS 4, Framer Motion, React Flow, Zustand, Shadcn-style UI |
| Backend | Supabase (PostgreSQL, Auth, RLS, Edge Functions) |
| IA | OpenAI API (chat streaming, embeddings, matching) |
| Deploy | Vercel + Supabase |

## Inicio rápido

```bash
cd youth-os
npm install
cp .env.example .env.local
# Edita .env.local con tus claves Supabase y OpenAI
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

### Demo sin backend

- Landing: `/`
- Registro → Onboarding IA: `/register` → `/onboarding`
- Dashboard y módulos: `/dashboard` (botón "Explorar demo" en login)

## Módulos

| Ruta | Descripción |
|------|-------------|
| `/` | Landing con partículas, grafo hero, testimonios |
| `/onboarding` | Onboarding conversacional con IA |
| `/dashboard` | Centro de comando — progreso, oportunidades, XP |
| `/mentor` | Mentor / coworker IA con streaming |
| `/opportunities` | Centro de oportunidades con match % |
| `/map` | Mapa vivo Cartagena + organizaciones |
| `/graph` | Grafo interactivo de habilidades (React Flow) |
| `/jobs` | Empleabilidad con match y skills gap |
| `/roadmaps` | Rutas profesionales inteligentes |
| `/cv` | Generador de CV con IA |
| `/presentations` | Presentaciones con IA |
| `/social` | Red social con recomendaciones |

## Base de datos

Migración inicial en `supabase/migrations/001_initial_schema.sql`:

- Perfiles, habilidades, intereses, oportunidades, empleos
- Espacios de liderazgo, eventos, roadmaps, CVs, presentaciones
- Conversaciones IA, matches, gamificación, conexiones sociales
- RLS y trigger de perfil automático

```bash
# Con Supabase CLI
supabase db push
```

## Documentación

- [Arquitectura](./docs/ARCHITECTURE.md)
- [Roadmap de desarrollo](./docs/ROADMAP.md)

## Genius Fest 2026

Proyecto hackathon — Cartagena, Colombia. Enfoque territorial con datos seed de Global Shapers, Jovesolides, DeltaX y zonas Getsemaní, Manga, Centro, Bocagrande.
