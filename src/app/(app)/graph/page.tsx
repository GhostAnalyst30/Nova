"use client";

import { motion } from "framer-motion";
import { Brain, Sparkles, Heart, Target, GraduationCap, MapPin } from "lucide-react";
import { PathwayGraph } from "@/components/graph/pathway-graph";
import { useAppStore } from "@/stores/use-app-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CARTAGENA_OPPORTUNITIES } from "@/data/seed-opportunities";

export default function GraphPage() {
  const user = useAppStore((s) => s.user);

  const opportunities = CARTAGENA_OPPORTUNITIES;
  const becas = opportunities.filter((o) => o.type === "beca");
  const eventos = opportunities.filter((o) => ["hackathon", "coworking", "bootcamp"].includes(o.type));

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Ruta neuronal de oportunidades</h1>
            <p className="text-zinc-400 mt-1">
              Tu perfil, habilidades y sueños conectados con becas, empleos, eventos y espacios de liderazgo en Cartagena
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-6"
      >
        <PathwayGraph />
      </motion.div>

      <div className="grid md:grid-cols-3 gap-4 mt-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-emerald-400" />
                Becas cerca de ti
              </CardTitle>
            </CardHeader>
            <CardContent>
              {becas.length > 0 ? (
                <ul className="space-y-2">
                  {becas.map((b, i) => (
                    <li key={i} className="text-sm text-zinc-300 flex items-start gap-2">
                      <Sparkles className="h-3 w-3 text-emerald-400 mt-0.5 shrink-0" />
                      <span>
                        <span className="text-white">{b.title}</span>
                        <span className="text-zinc-500 block text-xs">
                          {b.organization} · {b.neighborhood}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-zinc-500">No hay becas disponibles</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Target className="h-4 w-4 text-purple-400" />
                Eventos y convocatorias
              </CardTitle>
            </CardHeader>
            <CardContent>
              {eventos.length > 0 ? (
                <ul className="space-y-2">
                  {eventos.map((e, i) => (
                    <li key={i} className="text-sm text-zinc-300 flex items-start gap-2">
                      <Sparkles className="h-3 w-3 text-purple-400 mt-0.5 shrink-0" />
                      <span>
                        <span className="text-white">{e.title}</span>
                        <span className="text-zinc-500 block text-xs">
                          {e.organization} · {e.neighborhood}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-zinc-500">No hay eventos disponibles</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Heart className="h-4 w-4 text-rose-400" />
                Tu perfil YouthOS
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-zinc-500 mb-1">Explorador</p>
                <p className="text-sm text-white font-medium">
                  {user?.name || "Invitado"}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="default" className="text-[10px]">
                  Nivel {user?.level || 1}
                </Badge>
                <Badge variant="success" className="text-[10px]">
                  {user?.xp || 0} XP
                </Badge>
                <Badge variant="warning" className="text-[10px]">
                  🗓️ {user?.streak_days || 0} días
                </Badge>
              </div>
              <div>
                <p className="text-xs text-zinc-500 mb-1">Ubicación</p>
                <p className="text-sm text-zinc-300 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-zinc-500" />
                  Cartagena, Colombia
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 mb-1">Oportunidades disponibles</p>
                <p className="text-lg font-bold text-white">{opportunities.length}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
