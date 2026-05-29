"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Presentation, Download, ChevronLeft, ChevronRight, Sparkles, ExternalLink } from "lucide-react";
import { CARTAGENA_OPPORTUNITIES } from "@/data/seed-opportunities";

const SUGGESTED = [
  {
    id: "becas",
    title: "Oportunidades de becas en Cartagena",
    opp: CARTAGENA_OPPORTUNITIES[0],
    audience: "Jóvenes estudiantes de Cartagena",
  },
  {
    id: "mi-primera-chamba",
    title: "Mi Primera Chamba — Primer empleo juvenil",
    opp: CARTAGENA_OPPORTUNITIES.find((o) => o.id === "mi-primera-chamba"),
    audience: "Jóvenes de 16-28 años sin experiencia",
  },
  {
    id: "liderazgo",
    title: "Escuela de Liderazgo S2Cities",
    opp: CARTAGENA_OPPORTUNITIES.find((o) => o.id === "escuela-liderazgo-s2cities"),
    audience: "Líderes juveniles de Cartagena",
  },
];

interface Slide {
  title: string;
  content: string;
  color: string;
}

const COLORS = [
  "from-violet-600 to-fuchsia-500",
  "from-blue-600 to-cyan-400",
  "from-emerald-600 to-teal-400",
  "from-amber-500 to-orange-600",
  "from-rose-600 to-pink-400",
  "from-indigo-600 to-purple-500",
];

function generateSlides(topic: string, audience: string): Slide[] {
  const opps = CARTAGENA_OPPORTUNITIES.filter(
    (o) =>
      topic.toLowerCase().includes(o.type) ||
      o.title.toLowerCase().includes(topic.split(" ").slice(0, 3).join(" ").toLowerCase()) ||
      o.organization.toLowerCase().includes(topic.split(" ").slice(0, 2).join(" ").toLowerCase())
  );
  const featured = opps.length > 0 ? opps.slice(0, 4) : CARTAGENA_OPPORTUNITIES.slice(0, 4);

  return [
    {
      title: topic,
      content: `Una presentación para ${audience} sobre oportunidades de desarrollo juvenil en Cartagena de Indias.`,
      color: COLORS[0],
    },
    {
      title: "Contexto",
      content:
        "Cartagena es una ciudad con gran potencial juvenil. Cada año, cientos de jóvenes buscan oportunidades de formación, empleo y liderazgo para transformar sus comunidades y construir un futuro mejor.",
      color: COLORS[1],
    },
    {
      title: "Oportunidades destacadas",
      content: featured
        .map(
          (o, i) =>
            `${i + 1}. ${o.title}\n   ${o.organization} · ${o.neighborhood}\n   ${o.benefits.split(".")[0]}.`
        )
        .join("\n\n"),
      color: COLORS[2],
    },
    {
      title: "¿Por qué participar?",
      content:
        "Desarrollá habilidades profesionales y blandas. Conectá con empleadores y mentores. Accedé a becas y financiamiento. Formá parte de una red de jóvenes líderes en Cartagena.",
      color: COLORS[3],
    },
    {
      title: "Requisitos generales",
      content:
        featured.length > 0
          ? featured
              .map((o) => `• ${o.title}: ${o.requirements.slice(0, 80)}...`)
              .join("\n")
          : "• Ser joven entre 16 y 28 años\n• Residir en Cartagena\n• Tener interés en desarrollo personal y comunitario",
      color: COLORS[4],
    },
    {
      title: "Próximos pasos",
      content:
        "Explorá más oportunidades en inNOVA. Contactá a las organizaciones. Prepará tu postulación. ¡El futuro de Cartagena lo construimos juntos!",
      color: COLORS[5],
    },
  ];
}

export default function PresentationsPage() {
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [slides, setSlides] = useState<Slide[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 1500));
    setSlides(generateSlides(topic || "Oportunidades juveniles en Cartagena", audience || "Jóvenes de Cartagena"));
    setCurrentSlide(0);
    setGenerating(false);
  };

  const handleSuggestion = (title: string, aud: string) => {
    setTopic(title);
    setAudience(aud);
  };

  const handleExport = () => {
    const body = slides
      .map((s, i) => `--- Diapositiva ${i + 1} ---\n${s.title}\n\n${s.content}`)
      .join("\n\n");

    const content = `inNOVA · Presentación\nTema: ${topic}\nAudiencia: ${audience}\n\n${body}\n\n---\nGenerado por inNOVA — ${new Date().toLocaleDateString("es-CO")}`;

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Presentacion-${topic.slice(0, 20).replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-pink-500">
            <Presentation className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Generador de presentaciones</h1>
            <p className="text-zinc-400 mt-1">Creá diapositivas con oportunidades reales de Cartagena</p>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6 mt-8">
        <div className="space-y-4 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-purple-400" />
                Nueva presentación
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="Tema: Oportunidades juveniles en Cartagena"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
              <Input
                placeholder="Audiencia: Jóvenes de Cartagena"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              />
              <Button className="w-full" onClick={handleGenerate} disabled={generating}>
                {generating ? "Generando..." : slides.length > 0 ? "Regenerar" : "Generar diapositivas"}
              </Button>
              {slides.length > 0 && (
                <Button variant="outline" className="w-full" onClick={handleExport}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar texto
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Presentaciones sugeridas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {SUGGESTED.map((s) =>
                s.opp ? (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSuggestion(s.title, s.audience)}
                    className="w-full text-left rounded-lg border border-white/10 p-3 hover:border-purple-500/30 transition-all group"
                  >
                    <p className="text-sm text-white">{s.title}</p>
                    <p className="text-xs text-zinc-500">{s.opp.organization}</p>
                  </button>
                ) : null
              )}
              <a
                href={CARTAGENA_OPPORTUNITIES[0].url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-purple-400 hover:text-purple-300 mt-2"
              >
                <ExternalLink className="h-3 w-3" /> Ver oportunidades en Cartagena
              </a>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          {slides.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-zinc-400">
                  Diapositiva {currentSlide + 1} de {slides.length}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentSlide((p) => Math.max(0, p - 1))}
                    disabled={currentSlide === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentSlide((p) => Math.min(slides.length - 1, p + 1))}
                    disabled={currentSlide === slides.length - 1}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.25 }}
                >
                  <Card>
                    <CardContent className="p-0">
                      <div
                        className={`bg-gradient-to-br ${slides[currentSlide].color} rounded-t-xl p-8 min-h-[200px] flex items-end`}
                      >
                        <h2 className="text-2xl font-bold text-white">{slides[currentSlide].title}</h2>
                      </div>
                      <div className="p-6">
                        <p className="text-zinc-300 whitespace-pre-line leading-relaxed">
                          {slides[currentSlide].content}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatePresence>

              <div className="flex justify-center gap-1.5 mt-3">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentSlide(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === currentSlide ? "w-6 bg-purple-400" : "w-1.5 bg-white/20 hover:bg-white/40"
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                  <Presentation className="h-12 w-12 text-zinc-600 mx-auto mb-3" />
                  <p className="text-zinc-500">
                    Elegí un tema o escribí uno propio
                    <br />
                    y presioná &ldquo;Generar diapositivas&rdquo;
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
