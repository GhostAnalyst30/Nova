"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FileText, Download, Sparkles, ExternalLink } from "lucide-react";
import { CARTAGENA_OPPORTUNITIES } from "@/data/seed-opportunities";

export default function CVPage() {
  const [generating, setGenerating] = useState(false);
  const [targetJob, setTargetJob] = useState("Frontend Developer");

  const handleGenerate = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 1500));
    setGenerating(false);
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-1">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500">
          <FileText className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Generador de CV con IA</h1>
          <p className="text-zinc-400 mt-1">
            Optimización ATS, plantillas premium y adaptación por vacante
          </p>
        </div>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-5 w-5 text-violet-400" />
            Generar / optimizar CV
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm text-zinc-400">Vacante objetivo (opcional)</label>
            <Input
              className="mt-1"
              value={targetJob}
              onChange={(e) => setTargetJob(e.target.value)}
              placeholder="Ej: Frontend Developer"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {["modern", "tech", "minimal", "premium"].map((t) => (
              <button
                key={t}
                type="button"
                className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-zinc-400 hover:border-violet-500/50 hover:text-white capitalize"
              >
                {t}
              </button>
            ))}
          </div>
          <Button onClick={handleGenerate} disabled={generating}>
            {generating ? "Generando..." : "Generar con IA"}
          </Button>
          <p className="text-xs text-zinc-600">
            Conecta <code className="text-violet-400">OPENAI_API_KEY</code> para generación real. Mientras tanto, revisa las oportunidades activas para armar tu CV.
          </p>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Vista previa
          </CardTitle>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar PDF
          </Button>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl bg-white/5 p-8 text-zinc-400 text-sm min-h-[300px]">
            <p className="text-white font-semibold text-lg">Tu Nombre</p>
            <p className="text-violet-400">{targetJob}</p>
            <hr className="my-4 border-white/10" />
            <p>
              El CV se generará con IA usando tu perfil de onboarding, habilidades del grafo
              y experiencia. Por ahora puedes explorar las oportunidades disponibles en Cartagena
              para armar tu experiencia.
            </p>
            <div className="mt-4 space-y-2">
              {CARTAGENA_OPPORTUNITIES.filter((o) => o.type === "empleo" || o.type === "formacion").slice(0, 3).map((o) => (
                <a
                  key={o.id}
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs text-violet-400 hover:text-violet-300"
                >
                  <ExternalLink className="h-3 w-3" /> {o.title}
                </a>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
