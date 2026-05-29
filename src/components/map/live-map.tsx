"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MAP_ZONES, CARTAGENA_OPPORTUNITIES } from "@/data/seed-opportunities";

const ZONE_COORDS: Record<string, [number, number]> = {
  "Getsemaní": [10.421, -75.548],
  "Manga": [10.407, -75.512],
  "Centro": [10.423, -75.535],
  "Bocagrande": [10.403, -75.560],
  "Castillo Grande": [10.397, -75.565],
  "San Diego": [10.418, -75.539],
  "Bicentenario": [10.375, -75.490],
  "Pie de la Popa": [10.412, -75.517],
};

const ZONE_COLORS: Record<string, string> = {};
MAP_ZONES.forEach((z) => { ZONE_COLORS[z.name] = z.color; });

function fixLeafletIcon() {
  delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

interface LiveMapProps {
  className?: string;
  onZoneSelect?: (zoneName: string) => void;
}

export function LiveMap({ className, onZoneSelect }: LiveMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;
    fixLeafletIcon();

    const map = L.map(containerRef.current, {
      center: [10.405, -75.530],
      zoom: 13,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    MAP_ZONES.forEach((zone) => {
      const coords = ZONE_COORDS[zone.name];
      if (!coords) return;

      const marker = L.circleMarker(coords, {
        radius: 14,
        fillColor: zone.color,
        color: "#ffffff",
        weight: 2,
        opacity: 0.9,
        fillOpacity: 0.7,
      }).addTo(map);

      marker.bindTooltip(
        `<b style="color:${zone.color}">${zone.name}</b><br/>${zone.label}`,
        { direction: "top", offset: L.point(0, -10) }
      );

      marker.on("click", () => {
        onZoneSelect?.(zone.name);
        map.setView(coords, 15, { animate: true });
      });
    });

    CARTAGENA_OPPORTUNITIES.forEach((opp) => {
      const zoneEntry = MAP_ZONES.find((z) => opp.neighborhood === z.name);
      if (!zoneEntry) return;
      const coords = ZONE_COORDS[opp.neighborhood];
      if (!coords) return;

      const color = zoneEntry.color;
      const marker = L.circleMarker(coords, {
        radius: 6,
        fillColor: color,
        color: "#ffffff",
        weight: 1,
        opacity: 0.8,
        fillOpacity: 0.5,
      }).addTo(map);

      marker.bindPopup(`
        <b>${opp.title}</b><br/>
        <span style="font-size:11px;color:#666">${opp.organization}</span><br/>
        <span style="font-size:11px;color:#888">${opp.neighborhood}</span><br/>
        <a href="${opp.url}" target="_blank" style="font-size:11px;color:#a855f7">Ver convocatoria →</a>
      `);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [onZoneSelect]);

  return <div ref={containerRef} className={`rounded-2xl ${className || ""}`} />;
}
