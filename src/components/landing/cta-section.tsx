"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="py-24 px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mx-auto max-w-4xl rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-950/50 to-cyan-950/30 p-12 text-center relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-white">
            ¿Listo para incidir en tu territorio?
          </h2>
          <p className="mt-4 text-zinc-400 max-w-xl mx-auto">
            Únete al ecosistema que centraliza oportunidades juveniles y te acompaña con IA.
          </p>
          <Button size="lg" className="mt-8" asChild>
            <Link href="/register">Crear mi perfil gratis</Link>
          </Button>
        </div>
      </motion.div>
    </section>
  );
}
