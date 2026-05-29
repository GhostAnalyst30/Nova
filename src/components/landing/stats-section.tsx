"use client";

import { motion } from "framer-motion";

const stats = [
  { value: "2.4K+", label: "Oportunidades indexadas" },
  { value: "89%", label: "Match promedio IA" },
  { value: "15+", label: "Barrios en Cartagena" },
  { value: "48h", label: "Tiempo a primera conexión" },
];

export function StatsSection() {
  return (
    <section id="impacto" className="py-20 px-6 border-y border-white/5">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                {s.value}
              </div>
              <p className="mt-2 text-sm text-zinc-500">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
