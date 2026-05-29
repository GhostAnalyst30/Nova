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
    icon: Map,
    title: "1. Explorá el mapa",
    description: "8 zonas de Cartagena con marcadores reales. Encontrá becas, empleos y eventos cerca de tu barrio.",
    color: "text-emerald-400",
  },
  {
    icon: Bot,
    title: "2. Chateá con el mentor",
    description: "Preguntale lo que quieras al mentor IA. Te responde al instante con links directos a cada oportunidad.",
    color: "text-violet-400",
  },
  {
    icon: FileText,
    title: "3. Armá tu CV",
    description: "Generá un CV listo para postularte con oportunidades reales de Cartagena. Descargalo en un clic.",
    color: "text-blue-400",
  },
  {
    icon: Presentation,
    title: "4. Creá presentaciones",
    description: "Diapositivas con contenido real del ecosistema. Ideal para pitchs, ferias y entrevistas.",
    color: "text-orange-400",
  },
  {
    icon: GitBranch,
    title: "Grafo neuronal",
    description: "Visualizá las conexiones entre zonas, universidades, fundaciones y programas en un grafo vivo.",
    color: "text-cyan-400",
  },
  {
    icon: Briefcase,
    title: "Oportunidades reales",
    description: "22 oportunidades activas con URLs verificadas, requisitos, fechas y beneficios detallados.",
    color: "text-amber-400",
  },
  {
    icon: Users,
    title: "Sin registro",
    description: "No necesitás crear cuenta ni dar datos personales. Todo funciona desde el navegador.",
    color: "text-rose-400",
  },
  {
    icon: Trophy,
    title: "Hecho para Cartagena",
    description: "Diseñado con y para jóvenes cartageneros. Datos reales de la ciudad.",
    color: "text-fuchsia-400",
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
            inNOVA integra oportunidades, liderazgo, empleo y crecimiento en una sola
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
