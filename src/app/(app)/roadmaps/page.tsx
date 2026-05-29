"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Route } from "lucide-react";

const ROADMAP = {
  title: "Desarrollador de videojuegos",
  months: 18,
  progress: 28,
  steps: [
    { name: "Fundamentos de programación", done: true },
    { name: "C# / Unity básico", done: true },
    { name: "Game design", done: false },
    { name: "Proyecto portfolio", done: false },
    { name: "Networking en industria", done: false },
  ],
};

export default function RoadmapsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white">Roadmaps inteligentes</h1>
      <p className="text-zinc-400 mt-1">
        Rutas profesionales generadas por IA con timelines y skill trees
      </p>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Route className="h-5 w-5 text-violet-400" />
            {ROADMAP.title}
          </CardTitle>
          <p className="text-sm text-zinc-500">~{ROADMAP.months} meses estimados</p>
        </CardHeader>
        <CardContent>
          <Progress value={ROADMAP.progress} className="mb-6" />
          <p className="text-sm text-zinc-400 mb-4">{ROADMAP.progress}% completado</p>
          <div className="space-y-3">
            {ROADMAP.steps.map((step, i) => (
              <div
                key={step.name}
                className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3"
              >
                <span className="text-zinc-500 text-sm w-6">{i + 1}</span>
                <span className={step.done ? "text-zinc-500 line-through" : "text-white"}>
                  {step.name}
                </span>
                {step.done && <Badge variant="success">✓</Badge>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
