"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";

const testimonials = [
  {
    quote:
      "Por fin encontré convocatorias de liderazgo en Cartagena sin buscar en 20 grupos de WhatsApp.",
    author: "María Camila R.",
    role: "Líder ambiental, 22 años",
  },
  {
    quote:
      "El mentor IA me armó un roadmap para ser dev de videojuegos. En 3 meses conseguí mi primer proyecto freelance.",
    author: "Juan David M.",
    role: "Desarrollador, 24 años",
  },
  {
    quote:
      "El mapa de Getsemaní me conectó con un coworking y un hackathon. Ahora tengo equipo para mi startup.",
    author: "Valentina S.",
    role: "Emprendedora social, 21 años",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonios" className="py-24 px-6">
      <div className="mx-auto max-w-7xl">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-center text-white mb-12"
        >
          Voces del ecosistema
        </motion.h2>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.author}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="h-full">
                <CardContent className="pt-6">
                  <p className="text-zinc-300 italic">&ldquo;{t.quote}&rdquo;</p>
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="font-medium text-white">{t.author}</p>
                    <p className="text-sm text-zinc-500">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
