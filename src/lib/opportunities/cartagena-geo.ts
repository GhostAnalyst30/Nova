/** Límites aproximados de Cartagena para proyectar coordenadas al esquema del mapa (%) */
const BOUNDS = {
  latMin: 10.38,
  latMax: 10.46,
  lngMin: -75.57,
  lngMax: -75.48,
};

export const CARTAGENA_ZONES: Record<
  string,
  { name: string; mapX: number; mapY: number; lat: number; lng: number; aliases: string[] }
> = {
  getsemani: {
    name: "Getsemaní",
    mapX: 25,
    mapY: 55,
    lat: 10.4211,
    lng: -75.5483,
    aliases: ["getsemani", "getsemaní"],
  },
  manga: {
    name: "Manga",
    mapX: 70,
    mapY: 35,
    lat: 10.4074,
    lng: -75.5122,
    aliases: ["manga", "industrial"],
  },
  centro: {
    name: "Centro",
    mapX: 50,
    mapY: 22,
    lat: 10.3997,
    lng: -75.5144,
    aliases: ["centro", "centro histórico", "centro historico", "san diego"],
  },
  bocagrande: {
    name: "Bocagrande",
    mapX: 82,
    mapY: 72,
    lat: 10.406,
    lng: -75.555,
    aliases: ["bocagrande", "laguito"],
  },
  crespo: {
    name: "Crespo",
    mapX: 55,
    mapY: 68,
    lat: 10.415,
    lng: -75.52,
    aliases: ["crespo", "rafael nuñez"],
  },
  torices: {
    name: "Torices",
    mapX: 38,
    mapY: 38,
    lat: 10.41,
    lng: -75.505,
    aliases: ["torices"],
  },
};

export function latLngToMapPercent(lat: number, lng: number): { mapX: number; mapY: number } {
  const mapX =
    ((lng - BOUNDS.lngMin) / (BOUNDS.lngMax - BOUNDS.lngMin)) * 88 + 6;
  const mapY =
    ((BOUNDS.latMax - lat) / (BOUNDS.latMax - BOUNDS.latMin)) * 82 + 8;
  return {
    mapX: Math.min(94, Math.max(6, mapX)),
    mapY: Math.min(92, Math.max(8, mapY)),
  };
}

export function resolveNeighborhood(text: string | null | undefined): {
  neighborhood: string | null;
  mapX: number;
  mapY: number;
  lat: number | null;
  lng: number | null;
} {
  if (!text) {
    const c = CARTAGENA_ZONES.centro;
    return {
      neighborhood: "Cartagena",
      mapX: c.mapX,
      mapY: c.mapY,
      lat: c.lat,
      lng: c.lng,
    };
  }

  const lower = text.toLowerCase();
  for (const zone of Object.values(CARTAGENA_ZONES)) {
    if (
      zone.aliases.some((a) => lower.includes(a)) ||
      lower.includes(zone.name.toLowerCase())
    ) {
      return {
        neighborhood: zone.name,
        mapX: zone.mapX,
        mapY: zone.mapY,
        lat: zone.lat,
        lng: zone.lng,
      };
    }
  }

  if (lower.includes("cartagena")) {
    const c = CARTAGENA_ZONES.centro;
    return { neighborhood: "Cartagena", mapX: c.mapX, mapY: c.mapY, lat: c.lat, lng: c.lng };
  }

  const c = CARTAGENA_ZONES.centro;
  return { neighborhood: text, mapX: c.mapX, mapY: c.mapY, lat: null, lng: null };
}

export function proximityBetweenNeighborhoods(a: string | null, b: string | null): number {
  if (!a || !b) return 0.5;
  const na = a.toLowerCase();
  const nb = b.toLowerCase();
  if (na === nb || na.includes(nb) || nb.includes(na)) return 1;
  const adjacent: Record<string, string[]> = {
    getsemaní: ["centro", "san diego"],
    getsemani: ["centro"],
    centro: ["getsemaní", "manga", "san diego"],
    manga: ["centro", "crespo"],
    bocagrande: ["laguito", "crespo"],
    crespo: ["manga", "bocagrande"],
  };
  for (const [zone, neighbors] of Object.entries(adjacent)) {
    if (na.includes(zone) && neighbors.some((n) => nb.includes(n))) return 0.75;
  }
  return 0.35;
}
