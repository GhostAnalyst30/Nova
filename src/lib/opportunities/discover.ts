import { createHash } from "crypto";
import { completeJSON } from "@/lib/ai-providers";
import type { DiscoveredOpportunity, UserMatchProfile, DiscoverResponse } from "@/types/opportunity";
import { searchWebForOpportunities, type RawSearchHit } from "./search-web";
import { latLngToMapPercent, resolveNeighborhood } from "./cartagena-geo";
import {
  rankOpportunities,
  scoreOpportunity,
  FOR_YOU_DEFAULT_LIMIT,
  FOR_YOU_MIN_SCORE,
} from "./match";
import type { OpportunityType } from "@/types/opportunity";

const CACHE = new Map<string, { data: DiscoverResponse; expires: number }>();
const CACHE_TTL_MS = 60 * 60 * 1000;

const EXTRACT_SYSTEM = `Eres un analista de oportunidades juveniles en Cartagena, Colombia.
Extrae SOLO convocatorias, becas, hackathons, eventos, programas de liderazgo, empleo joven o participación ciudadana REALES encontrados en los resultados de búsqueda.

Reglas:
- Cada ítem DEBE tener url real (http/https) tomada de los resultados
- Si no hay ubicación clara, city="Cartagena", neighborhood=null
- type: convocatoria|beca|hackathon|liderazgo|coworking|bootcamp|evento|voluntariado|gubernamental|mesa_juvenil|emprendimiento|otro
- No inventes oportunidades que no aparezcan en el texto
- Prioriza Cartagena y Bolívar; incluye nacionales si aplican a jóvenes cartageneros
- deadline en ISO8601 si se menciona fecha límite, si no null

Responde JSON: { "opportunities": [{ "title", "description", "type", "organization", "city", "neighborhood", "deadline", "url", "tags": [] }] }`;

interface ExtractedRow {
  title: string;
  description: string;
  type: string;
  organization: string | null;
  city: string;
  neighborhood: string | null;
  deadline: string | null;
  url: string;
  tags: string[];
}

function cacheKey(profile: UserMatchProfile): string {
  return createHash("md5")
    .update(JSON.stringify(profile))
    .digest("hex");
}

function heuristicExtract(hits: RawSearchHit[]): ExtractedRow[] {
  const youthKeywords =
    /convocatoria|beca|hackathon|juventud|jóven|joven|empleo|voluntariado|liderazgo|participación|bootcamp|evento|inscripción|postúlate|postulate/i;

  return hits
    .filter((h) => youthKeywords.test(h.title + h.snippet) && h.url.startsWith("http"))
    .slice(0, 25)
    .map((h) => {
      let type: OpportunityType = "convocatoria";
      const t = (h.title + h.snippet).toLowerCase();
      if (t.includes("beca")) type = "beca";
      else if (t.includes("hackathon")) type = "hackathon";
      else if (t.includes("empleo") || t.includes("vacante")) type = "convocatoria";
      else if (t.includes("mesa") && t.includes("juvenil")) type = "mesa_juvenil";
      else if (t.includes("liderazgo")) type = "liderazgo";
      else if (t.includes("evento")) type = "evento";

      const loc = resolveNeighborhood(
        [h.title, h.snippet].join(" ").includes("Cartagena") ? "Cartagena" : h.snippet.slice(0, 80)
      );

      return {
        title: h.title.slice(0, 200),
        description: h.snippet.slice(0, 500) || h.title,
        type,
        organization: h.sourceName,
        city: "Cartagena",
        neighborhood: loc.neighborhood,
        deadline: null,
        url: h.url,
        tags: ["juventud", "cartagena"],
      };
    });
}

async function extractWithAI(hits: RawSearchHit[]): Promise<ExtractedRow[]> {
  const payload = hits.slice(0, 35).map((h) => ({
    title: h.title,
    url: h.url,
    snippet: h.snippet.slice(0, 600),
    source: h.sourceName,
  }));

  const result = await completeJSON<{ opportunities: ExtractedRow[] }>(
    EXTRACT_SYSTEM,
    JSON.stringify({ searchResults: payload, fetchedAt: new Date().toISOString() })
  );

  if (result?.opportunities?.length) {
    return result.opportunities.filter((o) => o.url?.startsWith("http") && o.title?.length > 5);
  }

  return heuristicExtract(hits);
}

function stableId(url: string, title: string): string {
  return createHash("sha256").update(url + title).digest("hex").slice(0, 16);
}

function toDiscovered(row: ExtractedRow, hit: RawSearchHit | undefined): Omit<
  DiscoveredOpportunity,
  "matchScore" | "matchReasons" | "proximityScore"
> {
  const geo = resolveNeighborhood(
    row.neighborhood || row.city || hit?.snippet?.slice(0, 100) || "Cartagena"
  );
  let mapX = geo.mapX;
  let mapY = geo.mapY;
  let lat = geo.lat;
  let lng = geo.lng;

  if (row.city?.toLowerCase().includes("cartagena") && lat && lng) {
    const p = latLngToMapPercent(lat, lng);
    mapX = p.mapX + (Math.random() - 0.5) * 6;
    mapY = p.mapY + (Math.random() - 0.5) * 6;
  }

  let daysLeft: number | null = null;
  if (row.deadline) {
    const d = new Date(row.deadline);
    if (!isNaN(d.getTime())) {
      daysLeft = Math.max(0, Math.ceil((d.getTime() - Date.now()) / 86400000));
    }
  }

  return {
    id: stableId(row.url, row.title),
    title: row.title,
    description: row.description,
    type: (row.type as OpportunityType) || "convocatoria",
    organization: row.organization,
    city: row.city || "Cartagena",
    neighborhood: geo.neighborhood,
    latitude: lat,
    longitude: lng,
    mapX: Math.min(94, Math.max(6, mapX)),
    mapY: Math.min(92, Math.max(8, mapY)),
    deadline: row.deadline,
    url: row.url,
    tags: row.tags?.length ? row.tags : ["juventud"],
    sourceUrl: row.url,
    sourceName: hit?.sourceName || row.organization || "Web",
    isReal: true,
    daysLeft,
    fetchedAt: new Date().toISOString(),
  };
}

export async function discoverOpportunities(
  profile: UserMatchProfile,
  options: { refresh?: boolean; forYouLimit?: number } = {}
): Promise<DiscoverResponse> {
  const key = cacheKey(profile);
  const cached = CACHE.get(key);
  if (!options.refresh && cached && cached.expires > Date.now()) {
    return { ...cached.data, meta: { ...cached.data.meta, cacheHit: true } };
  }

  const hits = await searchWebForOpportunities();
  const sourcesSearched = [...new Set(hits.map((h) => h.sourceName))];

  const extracted = await extractWithAI(hits);
  const hitByUrl = new Map(hits.map((h) => [h.url, h]));

  const base = extracted.map((row) => {
    const hit = hitByUrl.get(row.url) || hits.find((h) => row.url.includes(h.url) || h.url.includes(row.url));
    return toDiscovered(row, hit);
  });

  const scored: DiscoveredOpportunity[] = base.map((opp) => {
    const { matchScore, matchReasons, proximityScore } = scoreOpportunity(opp, profile);
    return { ...opp, matchScore, matchReasons, proximityScore };
  });

  const all = rankOpportunities(scored, profile);
  const limit = options.forYouLimit ?? FOR_YOU_DEFAULT_LIMIT;
  const forYou = all.filter((o) => o.matchScore >= FOR_YOU_MIN_SCORE).slice(0, limit);

  const response: DiscoverResponse = {
    forYou: forYou.length ? forYou : all.slice(0, limit),
    all,
    meta: {
      discoveredAt: new Date().toISOString(),
      total: all.length,
      fromWeb: true,
      sourcesSearched,
      cacheHit: false,
    },
  };

  CACHE.set(key, { data: response, expires: Date.now() + CACHE_TTL_MS });
  return response;
}
