"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MAP_ZONES } from "@/data/seed-opportunities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function TalentMap() {
  const [selected, setSelected] = useState<(typeof MAP_ZONES)[0] | null>(null);

  return (
    <div className="relative w-full aspect-[16/10] min-h-[400px] rounded-2xl border border-white/10 overflow-hidden glass">
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="absolute inset-0 bg-gradient-to-b from-violet-950/20 to-transparent" />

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
              x1={`${z.x}%`}
              y1={`${z.y}%`}
              x2={`${z2.x}%`}
              y2={`${z2.y}%`}
              stroke="url(#map-line)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          ))
        )}
      </svg>

      {MAP_ZONES.map((zone) => (
        <motion.button
          key={zone.id}
          type="button"
          className="absolute -translate-x-1/2 -translate-y-1/2 group"
          style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
          onClick={() => setSelected(zone)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <div
            className="h-4 w-4 rounded-full ring-4 ring-offset-2 ring-offset-[#030712] transition-all"
            style={{
              backgroundColor: zone.color,
              boxShadow: `0 0 20px ${zone.color}`,
            }}
          />
          <span className="absolute left-1/2 -translate-x-1/2 top-6 whitespace-nowrap text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity">
            {zone.name}
          </span>
        </motion.button>
      ))}

      <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs">
        <p className="text-xs text-zinc-500 mb-2">Cartagena · Mapa del talento juvenil</p>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute top-4 right-4 w-72"
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-lg" style={{ color: selected.color }}>
                  {selected.name}
                </CardTitle>
                <p className="text-sm text-zinc-400">{selected.label}</p>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {selected.nodes.map((n) => (
                    <Badge key={n} variant="outline">
                      {n}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-zinc-500 mt-4">
                  Eventos, vacantes y programas activos en esta zona.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
