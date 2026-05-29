"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Route, GraduationCap, Briefcase, Users, CalendarDays, ExternalLink } from "lucide-react";
import { CARTAGENA_OPPORTUNITIES } from "@/data/seed-opportunities";

const ROADMAPS = [
  {
    title: "Becas universitarias",
    icon: <GraduationCap className="h-5 w-5 text-emerald-400" />,
    color: "border-emerald-500/30 hover:border-emerald-500/50",
    steps: [
      "Identifica tu programa ideal",
      "Prepara documentos (ICFES, SISBÉN, cédula)",
      "Postula a beca (Alcaldía, ICETEX, U)",
      "Espera resultados y firma acta",
      "Inicia semestre con beca activa",
    ],
    opportunities: CARTAGENA_OPPORTUNITIES.filter((o) => o.type === "beca").length,
  },
  {
    title: "Primer empleo / prácticas",
    icon: <Briefcase className="h-5 w-5 text-amber-400" />,
    color: "border-amber-500/30 hover:border-amber-500/50",
    steps: [
      "Define tu perfil profesional",
      "Prepara hoja de vida",
      "Postula a Mi Primera Chamba o Proyectarse",
      "Asiste a entrevista",
      "Inicia práctica laboral",
    ],
    opportunities: CARTAGENA_OPPORTUNITIES.filter((o) => o.type === "empleo" || o.type === "formacion").length,
  },
  {
    title: "Liderazgo juvenil",
    icon: <Users className="h-5 w-5 text-sky-400" />,
    color: "border-sky-500/30 hover:border-sky-500/50",
    steps: [
      "Identifica tu causa",
      "Postula a Escuela de Liderazgo (Mi Sangre)",
      "Participa en bootcamp y sesiones",
      "Diseña iniciativa comunitaria",
      "Recibe cofinanciación y certificación",
    ],
    opportunities: CARTAGENA_OPPORTUNITIES.filter((o) => o.type === "liderazgo").length,
  },
  {
    title: "Eventos e innovación",
    icon: <CalendarDays className="h-5 w-5 text-purple-400" />,
    color: "border-purple-500/30 hover:border-purple-500/50",
    steps: [
      "Explora convocatorias abiertas",
      "Forma equipo multidisciplinario",
      "Participa en hackathon / foro",
      "Presenta tu propuesta",
      "Conecta con incubadoras",
    ],
    opportunities: CARTAGENA_OPPORTUNITIES.filter((o) => ["hackathon", "coworking", "bootcamp"].includes(o.type)).length,
  },
];

export default function RoadmapsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500">
            <Route className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Rutas profesionales</h1>
            <p className="text-zinc-400 mt-1">
              Roadmaps paso a paso para acceder a becas, empleo, liderazgo y eventos en Cartagena
            </p>
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        {ROADMAPS.map((rm, i) => (
          <motion.div
            key={rm.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className={`border ${rm.color} transition-all h-full`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  {rm.icon}
                  {rm.title}
                  <Badge variant="default" className="ml-auto text-[10px]">
                    {rm.opportunities} ops
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {rm.steps.map((step, j) => (
                    <div key={step} className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs text-zinc-400">
                        {j + 1}
                      </span>
                      <span className="text-sm text-zinc-300">{step}</span>
                    </div>
                  ))}
                </div>
                <a
                  href="/opportunities"
                  className="mt-4 inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors"
                >
                  <ExternalLink className="h-3 w-3" /> Ver oportunidades relacionadas
                </a>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
