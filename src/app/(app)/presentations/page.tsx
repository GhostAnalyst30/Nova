"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Presentation, Download } from "lucide-react";

export default function PresentationsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white">Presentaciones con IA</h1>
      <p className="text-zinc-400 mt-1">Storytelling, estructura y diseño visual automático</p>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-base">Nueva presentación</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input placeholder="Tema: Mi startup de impacto social" />
          <Input placeholder="Audiencia: Inversores / Hackathon" />
          <Button>Generar diapositivas</Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 mt-6">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="pt-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Presentation className="h-8 w-8 text-violet-400" />
                <div>
                  <p className="font-medium text-white">Diapositiva {i}</p>
                  <p className="text-xs text-zinc-500">Generada por IA</p>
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
        Exportación PDF y PPTX — próxima iteración
      </p>
    </div>
  );
}
