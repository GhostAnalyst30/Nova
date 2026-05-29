"use client";

import { motion } from "framer-motion";
import {
  Bot,
  GitBranch,
  Map,
  Trophy,
  Briefcase,
  Users,
  FileText,
  Presentation,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Bot,
    title: "Mentor IA",
    description: "Coworker inteligente que recuerda tu contexto y genera rutas profesionales.",
    color: "text-violet-400",
  },
  {
    icon: GitBranch,
    title: "Grafos de crecimiento",
    description: "Explora caminos entre habilidades, carreras, startups y oportunidades.",
    color: "text-cyan-400",
  },
  {
    icon: Map,
    title: "Mapa del talento",
    description: "Google Maps del ecosistema juvenil — Cartagena como grafo vivo.",
    color: "text-emerald-400",
  },
  {
    icon: Briefcase,
    title: "Empleabilidad IA",
    description: "Match con vacantes, habilidades faltantes y roadmaps personalizados.",
    color: "text-amber-400",
  },
  {
    icon: Trophy,
    title: "Gamificación",
    description: "XP, badges, streaks y logros por participar y crecer.",
    color: "text-fuchsia-400",
  },
  {
    icon: Users,
    title: "Red social inteligente",
    description: "Conecta con equipos, mentores y socios compatibles.",
    color: "text-rose-400",
  },
  {
    icon: FileText,
    title: "CV con IA",
    description: "Genera, optimiza ATS y adapta tu CV a cada vacante.",
    color: "text-blue-400",
  },
  {
    icon: Presentation,
    title: "Presentaciones",
    description: "Storytelling y diapositivas generadas por IA.",
    color: "text-orange-400",
  },
];

export function EcosystemSection() {
  return (
    <section id="ecosistema" className="relative py-24 px-6">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Un ecosistema,{" "}
            <span className="text-violet-400">infinitas conexiones</span>
          </h2>
          <p className="mt-4 text-zinc-400 max-w-2xl mx-auto">
            YouthOS integra oportunidades, liderazgo, empleo y crecimiento en una sola
            plataforma impulsada por inteligencia artificial.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="h-full hover:border-violet-500/30 transition-colors group">
                <CardHeader>
                  <f.icon className={`h-8 w-8 ${f.color} mb-2 group-hover:scale-110 transition-transform`} />
                  <CardTitle className="text-base">{f.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{f.description}</CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
