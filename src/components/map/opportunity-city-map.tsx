"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, ExternalLink, Sparkles } from "lucide-react";
import type { DiscoveredOpportunity } from "@/types/opportunity";
import { CARTAGENA_ZONES } from "@/lib/opportunities/cartagena-geo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatMatchScore } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface OpportunityCityMapProps {
  opportunities: DiscoveredOpportunity[];
  userNeighborhood?: string;
  highlightIds?: Set<string>;
  className?: string;
  title?: string;
}

function matchColor(score: number): string {
  if (score >= 85) return "#22c55e";
  if (score >= 70) return "#8b5cf6";
  return "#06b6d4";
}

export function OpportunityCityMap({
  opportunities,
  userNeighborhood,
  highlightIds,
  className,
  title = "Mapa de oportunidades — Cartagena",
}: OpportunityCityMapProps) {
  const [selected, setSelected] = useState<DiscoveredOpportunity | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const userZone = userNeighborhood
    ? Object.values(CARTAGENA_ZONES).find(
        (z) =>
          z.name.toLowerCase() === userNeighborhood.toLowerCase() ||
          z.aliases.some((a) => userNeighborhood.toLowerCase().includes(a))
      )
    : null;

  return (
    <div
      className={cn(
        "relative w-full aspect-[16/10] min-h-[360px] rounded-2xl border border-white/10 overflow-hidden glass",
        className
      )}
    >
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="absolute inset-0 bg-gradient-to-b from-violet-950/30 via-transparent to-cyan-950/20" />

      {/* Silueta esquemática de zonas */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40" aria-hidden>
        <ellipse cx="50%" cy="45%" rx="38%" ry="32%" fill="none" stroke="rgba(139,92,246,0.2)" strokeWidth="1" />
        <path
          d="M 15 55 Q 25 25 50 18 Q 75 15 88 40 Q 92 65 70 78 Q 45 88 22 70 Z"
          fill="rgba(6,182,212,0.03)"
          stroke="rgba(6,182,212,0.15)"
          strokeWidth="1"
        />
      </svg>

      {/* Zonas de referencia */}
      {Object.values(CARTAGENA_ZONES).map((zone) => (
        <div
          key={zone.name}
          className="absolute text-[10px] text-zinc-600 pointer-events-none -translate-x-1/2"
          style={{ left: `${zone.mapX}%`, top: `${zone.mapY}%` }}
        >
          {zone.name}
        </div>
      ))}

      {/* Tu ubicación */}
      {userZone && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
          style={{ left: `${userZone.mapX}%`, top: `${userZone.mapY}%` }}
        >
          <div className="relative">
            <span className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-cyan-400 font-medium">
              Tú · {userZone.name}
            </span>
            <div className="h-5 w-5 rounded-full border-2 border-cyan-400 bg-cyan-400/30 animate-pulse" />
          </div>
        </div>
      )}

      {/* Pins de oportunidades */}
      {opportunities.map((opp) => {
        const isHighlight = highlightIds?.has(opp.id) ?? true;
        const isHovered = hoveredId === opp.id;
        const color = matchColor(opp.matchScore);

        return (
          <motion.button
            key={opp.id}
            type="button"
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
              !isHighlight && "opacity-40"
            )}
            style={{ left: `${opp.mapX}%`, top: `${opp.mapY}%` }}
            onClick={() => setSelected(opp)}
            onMouseEnter={() => setHoveredId(opp.id)}
            onMouseLeave={() => setHoveredId(null)}
            whileHover={{ scale: 1.2 }}
            aria-label={`${opp.title}, match ${opp.matchScore}%`}
          >
            <div
              className={cn(
                "rounded-full transition-all",
                isHovered || selected?.id === opp.id ? "h-5 w-5" : "h-3.5 w-3.5"
              )}
              style={{
                backgroundColor: color,
                boxShadow: `0 0 ${isHovered ? 24 : 12}px ${color}`,
              }}
            />
            {(isHovered || selected?.id === opp.id) && (
              <span className="absolute left-1/2 -translate-x-1/2 top-5 whitespace-nowrap text-[10px] font-medium text-white bg-black/60 px-2 py-0.5 rounded-md max-w-[140px] truncate">
                {formatMatchScore(opp.matchScore)}
              </span>
            )}
          </motion.button>
        );
      })}

      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2 pointer-events-none">
        <div>
          <p className="text-xs font-medium text-white flex items-center gap-1">
            <MapPin className="h-3 w-3 text-violet-400" />
            {title}
          </p>
          <p className="text-[10px] text-zinc-500 mt-0.5">
            {opportunities.length} oportunidades en el mapa · datos reales de la web
          </p>
        </div>
        <div className="flex gap-2 text-[10px] text-zinc-500">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> 85%+
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-violet-500" /> 70%+
          </span>
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-3 right-3 left-3 sm:left-auto sm:w-80 z-30"
          >
            <Card className="border-violet-500/30 shadow-2xl">
              <CardHeader className="pb-2">
                <div className="flex justify-between gap-2">
                  <Badge variant={selected.matchScore >= 85 ? "success" : "default"}>
                    Match {formatMatchScore(selected.matchScore)}
                  </Badge>
                  {selected.isReal && (
                    <Badge variant="outline" className="text-[10px]">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Web
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-sm leading-snug">{selected.title}</CardTitle>
                <p className="text-xs text-zinc-500 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {selected.neighborhood ? `${selected.neighborhood}, ` : ""}
                  {selected.city}
                </p>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-xs text-zinc-400 line-clamp-3">{selected.description}</p>
                {selected.matchReasons.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {selected.matchReasons.map((r) => (
                      <Badge key={r} variant="outline" className="text-[10px]">
                        {r}
                      </Badge>
                    ))}
                  </div>
                )}
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
                >
                  Ver convocatoria original <ExternalLink className="h-3 w-3" />
                </a>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
