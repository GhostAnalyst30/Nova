"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Sparkles, Briefcase, MapPin } from "lucide-react";
import { CARTAGENA_OPPORTUNITIES } from "@/data/seed-opportunities";
import { useAppStore } from "@/stores/use-app-store";

const TEMPLATES = [
  { id: "modern", label: "Moderno", color: "border-violet-500/50" },
  { id: "tech", label: "Tech", color: "border-cyan-500/50" },
  { id: "minimal", label: "Minimal", color: "border-zinc-500/50" },
  { id: "premium", label: "Premium", color: "border-amber-500/50" },
];

export default function CVPage() {
  const user = useAppStore((s) => s.user);
  const userProfile = useAppStore((s) => s.userProfile);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [targetJob, setTargetJob] = useState("Frontend Developer");
  const [template, setTemplate] = useState("modern");

  const empleos = useMemo(
    () => CARTAGENA_OPPORTUNITIES.filter((o) => o.type === "empleo" || o.type === "formacion"),
    []
  );

  const nombre = user?.name || "Explorador inNOVA";
  const barrio = userProfile?.neighborhood || "Cartagena";

  const handleGenerate = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 2000));
    setGenerating(false);
    setGenerated(true);
  };

  const handleExport = () => {
    const content = `
--- inNOVA CV ---
Nombre: ${nombre}
Vacante: ${targetJob}
Ubicación: ${barrio}, Cartagena

Experiencia relevante:
${empleos.slice(0, 4).map((e) => `- ${e.title} (${e.organization})`).join("\n")}

Habilidades: Trabajo en equipo, liderazgo juvenil, pensamiento crítico
Idiomas: Español nativo

Generado por inNOVA — ${new Date().toLocaleDateString("es-CO")}
    `.trim();

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CV-${nombre.replace(/\s+/g, "_")}-${targetJob.replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Generador de CV</h1>
            <p className="text-zinc-400 mt-1">
              Creá tu CV con oportunidades reales de Cartagena
            </p>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-5 w-5 text-violet-400" />
                Datos del CV
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-zinc-400">Nombre</label>
                <Input className="mt-1" value={nombre} disabled />
              </div>
              <div>
                <label className="text-sm text-zinc-400">Vacante objetivo</label>
                <Input
                  className="mt-1"
                  value={targetJob}
                  onChange={(e) => setTargetJob(e.target.value)}
                  placeholder="Ej: Frontend Developer"
                />
              </div>
              <div>
                <label className="text-sm text-zinc-400">Ubicación</label>
                <Input className="mt-1" value={`${barrio}, Cartagena`} disabled />
              </div>
              <div>
                <label className="text-sm text-zinc-400">Plantilla</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTemplate(t.id)}
                      className={`rounded-lg border px-3 py-1.5 text-sm capitalize transition-all ${
                        template === t.id
                          ? `${t.color} text-white bg-white/10`
                          : "border-white/10 text-zinc-400 hover:border-white/30"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <Button onClick={handleGenerate} disabled={generating} className="w-full">
                {generating ? "Generando CV..." : generated ? "Regenerar CV" : "Generar CV demo"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-amber-400" />
                Experiencia sugerida
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {empleos.slice(0, 5).map((e) => (
                <div key={e.id} className="flex items-start gap-2 text-sm">
                  <Briefcase className="h-3.5 w-3.5 text-zinc-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-zinc-300">{e.title}</p>
                    <p className="text-xs text-zinc-500">{e.organization}</p>
                  </div>
                </div>
              ))}
              <p className="text-xs text-zinc-600 mt-2">
                Estas oportunidades se incluirán como experiencia en tu CV
              </p>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Vista previa
              </CardTitle>
              <Button variant="outline" size="sm" onClick={handleExport} disabled={!generated}>
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
            </CardHeader>
            <CardContent>
              <motion.div
                className={`rounded-xl bg-white/5 p-6 text-sm min-h-[400px] ${
                  template === "tech" ? "font-mono" : ""
                }`}
                animate={{ opacity: generated ? 1 : 0.5 }}
              >
                {generated ? (
                  <div className="space-y-4">
                    <div className="text-center border-b border-white/10 pb-4">
                      <p className="text-white font-bold text-xl tracking-tight">
                        {template === "premium" ? "✦ " : ""}{nombre.toUpperCase()}
                      </p>
                      <p className="text-violet-400 text-sm mt-1">{targetJob}</p>
                      <p className="text-zinc-500 text-xs mt-1 flex items-center justify-center gap-1">
                        <MapPin className="h-3 w-3" /> {barrio}, Cartagena · Colombia
                      </p>
                    </div>

                    <div>
                      <p className="text-zinc-400 font-semibold text-xs uppercase tracking-wider mb-2">
                        {template === "tech" ? ">_ perfil" : "Perfil profesional"}
                      </p>
                      <p className="text-zinc-300 leading-relaxed">
                        {template === "minimal"
                          ? `Joven de ${barrio}, Cartagena, apasionado por ${targetJob}. Enfoque en impacto social y desarrollo juvenil.`
                          : `Joven líder de ${barrio}, Cartagena, con experiencia en participación juvenil y desarrollo comunitario. Apasionado por ${targetJob}. Formación en liderazgo colaborativo, innovación social y empleabilidad. Comprometido con la transformación positiva de Cartagena a través de la tecnología y el trabajo en equipo.`}
                      </p>
                    </div>

                    <div>
                      <p className="text-zinc-400 font-semibold text-xs uppercase tracking-wider mb-2">
                        {template === "tech" ? ">_ experiencia" : "Experiencia"}
                      </p>
                      <div className="space-y-2">
                        {empleos.slice(0, 4).map((e) => (
                          <div key={e.id} className="border-l-2 border-violet-500/30 pl-3">
                            <p className="text-white text-sm">{e.title}</p>
                            <p className="text-zinc-500 text-xs">{e.organization} · {e.neighborhood}</p>
                            <p className="text-zinc-500 text-xs mt-0.5">{e.benefits.slice(0, 60)}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-zinc-400 font-semibold text-xs uppercase tracking-wider mb-2">
                        {template === "tech" ? ">_ habilidades" : "Habilidades"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {["Trabajo en equipo", "Liderazgo juvenil", "Innovación social", "Comunicación", "Pensamiento crítico", "Participación ciudadana"].map((s) => (
                          <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>
                        ))}
                      </div>
                    </div>

                    {template === "premium" && (
                      <div className="text-center text-[10px] text-zinc-600 pt-4 border-t border-white/10">
                        Generado por inNOVA · {new Date().toLocaleDateString("es-CO")}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-zinc-600">
                    <p className="text-center">
                      Completá los datos y presioná &ldquo;Generar CV demo&rdquo;
                      <br />para ver una previsualización
                    </p>
                  </div>
                )}
              </motion.div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
