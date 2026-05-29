"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Presentation, Download, ExternalLink } from "lucide-react";
import { CARTAGENA_OPPORTUNITIES } from "@/data/seed-opportunities";

export default function PresentationsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-1">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-pink-500">
          <Presentation className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Presentaciones con IA</h1>
          <p className="text-zinc-400 mt-1">Storytelling, estructura y diseño visual automático</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nueva presentación</CardTitle>
            <p className="text-xs text-zinc-500">Conecta OPENAI_API_KEY para generar diapositivas</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input placeholder="Tema: Mi startup de impacto social" />
            <Input placeholder="Audiencia: Inversores / Hackathon" />
            <Button>Generar diapositivas</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Presentaciones sugeridas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { title: "Becas Cartagena 500 Años", opp: CARTAGENA_OPPORTUNITIES[0] },
              { title: "Mi Primera Chamba — Prácticas", opp: CARTAGENA_OPPORTUNITIES.find((o) => o.id === "mi-primera-chamba") },
              { title: "Escuela de Liderazgo S2Cities", opp: CARTAGENA_OPPORTUNITIES.find((o) => o.id === "escuela-liderazgo-s2cities") },
            ].map((s) =>
              s.opp ? (
                <a
                  key={s.title}
                  href={s.opp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-white/10 p-3 hover:border-purple-500/30 transition-all group"
                >
                  <div>
                    <p className="text-sm text-white">{s.title}</p>
                    <p className="text-xs text-zinc-500">{s.opp.organization}</p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-zinc-600 group-hover:text-purple-400 transition-colors" />
                </a>
              ) : null
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 mt-6">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="pt-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Presentation className="h-8 w-8 text-violet-400" />
                <div>
                  <p className="font-medium text-white">Diapositiva {i}</p>
                  <p className="text-xs text-zinc-500">
                    {i === 1 ? "Portada y objetivos" : i === 2 ? "Contexto y problema" : "Propuesta de valor"}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm">
                <Download className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-xs text-zinc-600 mt-6 text-center">
        Exportación PDF y PPTX — próxima iteración. Mientras, revisa las oportunidades para armar tu pitch.
      </p>
    </div>
  );
}
