"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, UserPlus } from "lucide-react";

const CONNECTIONS = [
  { name: "Ana L.", role: "Diseñadora UX", match: 88, tags: ["Figma", "Impacto social"] },
  { name: "Carlos M.", role: "Dev Full Stack", match: 85, tags: ["React", "Startups"] },
  { name: "Laura P.", role: "Líder ambiental", match: 92, tags: ["Liderazgo", "Cartagena"] },
];

export default function SocialPage() {
  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white">Red social inteligente</h1>
      <p className="text-zinc-400 mt-1">
        Conecta con equipos, mentores y socios — recomendaciones por compatibilidad IA
      </p>

      <div className="grid gap-4 mt-8">
        {CONNECTIONS.map((c) => (
          <Card key={c.name}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-base">{c.name}</CardTitle>
                  <p className="text-sm text-zinc-500">{c.role}</p>
                </div>
              </div>
              <Badge variant="success">{c.match}% Match</Badge>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {c.tags.map((t) => (
                  <Badge key={t} variant="outline">
                    {t}
                  </Badge>
                ))}
              </div>
              <Button size="sm">
                <UserPlus className="h-4 w-4 mr-1" />
                Conectar
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
