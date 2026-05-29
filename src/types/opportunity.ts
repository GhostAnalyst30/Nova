export type OpportunityType =
  | "convocatoria"
  | "beca"
  | "hackathon"
  | "liderazgo"
  | "coworking"
  | "incubadora"
  | "bootcamp"
  | "evento"
  | "voluntariado"
  | "gubernamental"
  | "mesa_juvenil"
  | "innovacion_social"
  | "emprendimiento"
  | "otro";

export interface DiscoveredOpportunity {
  id: string;
  title: string;
  description: string;
  type: OpportunityType;
  organization: string | null;
  city: string;
  neighborhood: string | null;
  latitude: number | null;
  longitude: number | null;
  mapX: number;
  mapY: number;
  deadline: string | null;
  url: string;
  tags: string[];
  sourceUrl: string;
  sourceName: string;
  isReal: boolean;
  matchScore: number;
  matchReasons: string[];
  proximityScore: number;
  daysLeft: number | null;
  fetchedAt: string;
}

export interface UserMatchProfile {
  interests: string[];
  passions?: string;
  neighborhood?: string;
  leadership_style?: string;
  work_preference?: string;
}

export interface DiscoverResponse {
  forYou: DiscoveredOpportunity[];
  all: DiscoveredOpportunity[];
  meta: {
    discoveredAt: string;
    total: number;
    fromWeb: boolean;
    sourcesSearched: string[];
    cacheHit: boolean;
  };
}
