"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, UserPlus, ExternalLink, Globe, Heart } from "lucide-react";
import { CARTAGENA_FOUNDATIONS, CARTAGENA_OPPORTUNITIES } from "@/data/seed-opportunities";

const CONNECTIONS = CARTAGENA_FOUNDATIONS.filter((f) => f.url).map((f, i) => ({
  name: f.name,
  role: f.focus,
  match: 70 + (i * 7) % 30,
  tags: f.focus.toLowerCase().split(", ").slice(0, 3),
  url: f.url!,
  neighborhood: f.neighborhood,
}));

export default function SocialPage() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-pink-500">
            <Users className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Red social inteligente</h1>
            <p className="text-zinc-400 mt-1">
              Conecta con fundaciones, organizaciones y comunidades activas en Cartagena
            </p>
          </div>
        </div>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {CONNECTIONS.map((c, i) => (
          <motion.a
            key={c.name}
            href={c.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Card className="hover:border-rose-500/30 transition-all h-full group">
              <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-600 to-violet-500">
                    <Heart className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-sm truncate">{c.name}</CardTitle>
                    <p className="text-xs text-zinc-500 truncate">{c.neighborhood}</p>
                  </div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-zinc-600 group-hover:text-rose-400 shrink-0 transition-colors" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-zinc-400 line-clamp-2">{c.role}</p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {c.tags.map((t) => (
                    <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.a>
        ))}
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="h-5 w-5 text-violet-400" />
            Comunidades activas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { name: "Global Shapers Cartagena", url: "https://www.globalshapers.org/hubs/cartagena" },
              { name: "Jovesolides Colombia", url: "https://www.jovesolides.org" },
              { name: "Fundación Mi Sangre", url: "https://fundacionmisangre.org" },
              { name: "Fundación Santo Domingo", url: "https://fundacionsantodomingo.org" },
            ].map((g) => (
              <a
                key={g.name}
                href={g.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 hover:border-violet-500/30 hover:text-white transition-all"
              >
                <Users className="h-4 w-4 text-violet-400 shrink-0" />
                <span className="truncate">{g.name}</span>
                <ExternalLink className="h-3 w-3 text-zinc-600 ml-auto shrink-0" />
              </a>
            ))}
          </div>
        </CardContent>
      </Card>

      {CARTAGENA_OPPORTUNITIES.filter((o) => o.type === "liderazgo" || o.type === "hackathon").length > 0 && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-emerald-400" />
              Convocatorias abiertas para conectar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {CARTAGENA_OPPORTUNITIES.filter((o) => o.type === "liderazgo").slice(0, 5).map((o) => (
                <a
                  key={o.id}
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-zinc-300 hover:text-violet-400 transition-colors"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                  {o.title}
                  <span className="text-xs text-zinc-600 ml-auto">{o.organization}</span>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
