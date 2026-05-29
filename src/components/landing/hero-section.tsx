"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Brain, MapPin, Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroGraph } from "./hero-graph";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center pt-24 pb-20 px-6">
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[600px] gradient-orb pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl w-full grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300 mb-6">
              <Brain className="h-4 w-4" />
              Ecosistema IA para juventudes
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1]"
          >
            Tu sistema operativo de{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent neon-text">
              crecimiento
            </span>{" "}
            juvenil
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-lg text-zinc-400 max-w-xl leading-relaxed"
          >
            Centraliza oportunidades, convocatorias y mesas de participación. Conecta con
            liderazgo, empleabilidad e innovación en Cartagena — con un mentor IA que te
            conoce.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 flex flex-wrap gap-4"
          >
            <Button size="lg" asChild>
              <Link href="/register">
                Explorar el ecosistema
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/dashboard">Ver demo</Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-10 flex flex-wrap gap-6 text-sm text-zinc-500"
          >
            <span className="flex items-center gap-2">
              <Network className="h-4 w-4 text-violet-400" />
              Grafos de habilidades
            </span>
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-cyan-400" />
              Mapa vivo — Cartagena
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          <HeroGraph />
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="absolute -bottom-4 -right-4 glass rounded-xl px-4 py-3 text-sm"
          >
            <span className="text-emerald-400 font-semibold">89% Match</span>
            <p className="text-zinc-400 text-xs mt-0.5">Liderazgo Ambiental · 3 días</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
