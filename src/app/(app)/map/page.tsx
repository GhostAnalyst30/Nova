"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin, ExternalLink, Globe, Layers,
  Building2, GraduationCap, Users, Target,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MAP_ZONES, CARTAGENA_UNIVERSITIES, CARTAGENA_FOUNDATIONS, CARTAGENA_OPPORTUNITIES } from "@/data/seed-opportunities";

const LiveMap = dynamic(() => import("@/components/map/live-map").then((m) => m.LiveMap), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center text-zinc-500 text-sm">
      Cargando mapa interactivo...
    </div>
  ),
});

const GOOGLE_MAPS_BASE = "https://www.google.com/maps/search";

export default function MapPage() {
  const [viewMode, setViewMode] = useState<"interactivo" | "esquematico">("interactivo");
  const [selectedZone, setSelectedZone] = useState<typeof MAP_ZONES[0] | null>(null);

  const zoneOpps = (zoneName: string) =>
    CARTAGENA_OPPORTUNITIES.filter((o) => o.neighborhood.includes(zoneName));

  const handleZoneSelect = useCallback((zoneName: string) => {
    const zone = MAP_ZONES.find((z) => z.name === zoneName);
    if (zone) setSelectedZone(zone);
  }, []);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-cyan-500">
            <MapPin className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">Mapa vivo de oportunidades</h1>
            <p className="text-zinc-400 mt-1">
              Universidades, fundaciones, becas y espacios de liderazgo georreferenciados en Cartagena
            </p>
          </div>
        </div>
      </motion.div>

      <div className="mt-6 relative">
        <div className="relative w-full h-[550px] rounded-2xl border border-white/10 overflow-hidden glass">
          <div className="absolute top-3 right-3 z-30 flex gap-2">
            <button
              onClick={() => setViewMode("interactivo")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                viewMode === "interactivo"
                  ? "bg-violet-500/30 text-violet-300 border border-violet-500/50"
                  : "bg-white/10 text-zinc-400 border border-transparent hover:bg-white/20"
              }`}
            >
              <Globe className="h-3 w-3" /> Interactivo
            </button>
            <button
              onClick={() => setViewMode("esquematico")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                viewMode === "esquematico"
                  ? "bg-violet-500/30 text-violet-300 border border-violet-500/50"
                  : "bg-white/10 text-zinc-400 border border-transparent hover:bg-white/20"
              }`}
            >
              <Layers className="h-3 w-3" /> Esquemático
            </button>
          </div>

          <AnimatePresence mode="wait">
            {viewMode === "interactivo" ? (
              <motion.div
                key="interactivo"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 [&_.leaflet-container]:h-full [&_.leaflet-container]:w-full"
              >
                <LiveMap onZoneSelect={handleZoneSelect} className="h-full w-full" />
              </motion.div>
            ) : (
              <motion.div
                key="esquematico"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0"
              >
                <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden>
                  <defs>
                    <linearGradient id="map-line" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.3" />
                    </linearGradient>
                  </defs>
                  {MAP_ZONES.map((z, i) =>
                    MAP_ZONES.slice(i + 1).map((z2) => (
                      <line
                        key={`${z.id}-${z2.id}`}
                        x1={`${z.x}%`} y1={`${z.y}%`}
                        x2={`${z2.x}%`} y2={`${z2.y}%`}
                        stroke="url(#map-line)" strokeWidth="1" strokeDasharray="4 4"
                      />
                    ))
                  )}
                </svg>
                {MAP_ZONES.map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    className="absolute -translate-x-1/2 -translate-y-1/2 group z-20"
                    style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                    onClick={() => setSelectedZone(selectedZone?.id === zone.id ? null : zone)}
                  >
                    <div
                      className="h-5 w-5 rounded-full ring-4 ring-offset-2 ring-offset-[#030712] transition-all animate-pulse-glow"
                      style={{
                        backgroundColor: zone.color,
                        boxShadow: `0 0 25px ${zone.color}`,
                      }}
                    />
                    <span className="absolute left-1/2 -translate-x-1/2 top-7 whitespace-nowrap text-sm font-semibold text-white opacity-0 group-hover:opacity-100 transition-all drop-shadow-lg">
                      {zone.name}
                    </span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2 z-20">
            <div>
              <p className="text-xs font-medium text-white flex items-center gap-1">
                <MapPin className="h-3 w-3 text-violet-400" />
                {viewMode === "interactivo" ? "OpenStreetMap — Cartagena" : "Mapa esquemático — Cartagena"}
              </p>
              <p className="text-[10px] text-zinc-500 mt-0.5">
                {CARTAGENA_OPPORTUNITIES.length} oportunidades · {CARTAGENA_UNIVERSITIES.length} universidades · {CARTAGENA_FOUNDATIONS.length} fundaciones
              </p>
            </div>
          </div>

          <AnimatePresence>
            {selectedZone && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute top-14 right-4 w-72 z-30"
              >
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg" style={{ color: selectedZone.color }}>
                      {selectedZone.name}
                    </CardTitle>
                    <p className="text-sm text-zinc-400">{selectedZone.label}</p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {selectedZone.nodes.map((n) => (
                        <Badge key={n} variant="outline" className="text-[10px]">{n}</Badge>
                      ))}
                    </div>
                    {zoneOpps(selectedZone.name).length > 0 && (
                      <div>
                        <p className="text-xs text-zinc-500 mb-1">Oportunidades en esta zona:</p>
                        <div className="space-y-1">
                          {zoneOpps(selectedZone.name).slice(0, 3).map((opp) => (
                            <a
                              key={opp.id}
                              href={opp.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-xs text-violet-400 hover:text-violet-300 hover:underline truncate"
                            >
                              {opp.title}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    <a
                      href={`${GOOGLE_MAPS_BASE}/${encodeURIComponent(selectedZone.name)}+Cartagena+Colombia`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 mt-2"
                    >
                      <ExternalLink className="h-3 w-3" /> Ver en Google Maps
                    </a>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-violet-400" />
              Universidades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">{CARTAGENA_UNIVERSITIES.length}</p>
            <p className="text-xs text-zinc-500 mt-1">IES aliadas con becas activas</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Target className="h-4 w-4 text-emerald-400" />
              Oportunidades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">{CARTAGENA_OPPORTUNITIES.length}</p>
            <p className="text-xs text-zinc-500 mt-1">Becas, empleos, liderazgo y eventos</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="h-4 w-4 text-amber-400" />
              Fundaciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">{CARTAGENA_FOUNDATIONS.length}</p>
            <p className="text-xs text-zinc-500 mt-1">Organizaciones activas en Cartagena</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Building2 className="h-4 w-4 text-cyan-400" />
              Zonas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">{MAP_ZONES.length}</p>
            <p className="text-xs text-zinc-500 mt-1">Barrios con ecosistema juvenil</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <MapPin className="h-5 w-5 text-violet-400" />
          Universidades por zona
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CARTAGENA_UNIVERSITIES.map((u, i) => (
            <motion.a
              key={u.name}
              href={u.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="glass rounded-xl border border-white/10 p-4 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600/20 to-cyan-600/20">
                  <Building2 className="h-4 w-4 text-violet-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate group-hover:text-violet-300 transition-colors">{u.name}</p>
                  <p className="text-xs text-zinc-500">{u.neighborhood} · {u.careers} programas</p>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-zinc-600 group-hover:text-violet-400 shrink-0 ml-auto transition-colors" />
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </div>
  );
}
