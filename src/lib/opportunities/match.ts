import type { DiscoveredOpportunity, UserMatchProfile } from "@/types/opportunity";
import { proximityBetweenNeighborhoods } from "./cartagena-geo";

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2);
}

function interestOverlap(opp: DiscoveredOpportunity, interests: string[]): number {
  const oppTokens = new Set([
    ...tokenize(opp.title),
    ...tokenize(opp.description),
    ...opp.tags.flatMap(tokenize),
    ...tokenize(opp.type),
    ...tokenize(opp.organization || ""),
  ]);

  let hits = 0;
  for (const interest of interests) {
    const parts = tokenize(interest);
    if (parts.some((p) => oppTokens.has(p) || [...oppTokens].some((t) => t.includes(p)))) {
      hits++;
    }
  }
  return interests.length ? hits / interests.length : 0;
}

export function scoreOpportunity(
  opp: Omit<DiscoveredOpportunity, "matchScore" | "matchReasons" | "proximityScore">,
  profile: UserMatchProfile
): { matchScore: number; matchReasons: string[]; proximityScore: number } {
  const reasons: string[] = [];
  const interests = [
    ...profile.interests,
    ...(profile.passions ? tokenize(profile.passions) : []),
    ...(profile.leadership_style ? [profile.leadership_style] : []),
  ].filter(Boolean);

  let score = 40;

  const overlap = interestOverlap(opp as DiscoveredOpportunity, interests);
  const interestPoints = Math.round(overlap * 35);
  score += interestPoints;
  if (interestPoints >= 20) reasons.push("Alineado con tus intereses");

  const prox = proximityBetweenNeighborhoods(profile.neighborhood || null, opp.neighborhood);
  const proxPoints = Math.round(prox * 20);
  score += proxPoints;
  if (prox >= 0.9) reasons.push("Cerca de tu zona");
  else if (prox >= 0.7) reasons.push("Barrio vecino al tuyo");

  if (opp.daysLeft != null && opp.daysLeft > 0 && opp.daysLeft <= 7) {
    score += 12;
    reasons.push("Cierra pronto — actúa ya");
  } else if (opp.daysLeft != null && opp.daysLeft <= 21) {
    score += 6;
  }

  if (profile.work_preference === "entrepreneur" && ["emprendimiento", "hackathon", "incubadora", "coworking"].includes(opp.type)) {
    score += 8;
    reasons.push("Encaja con tu perfil emprendedor");
  }
  if (profile.work_preference === "employee" && ["bootcamp", "convocatoria", "beca"].includes(opp.type)) {
    score += 6;
    reasons.push("Orientado a empleabilidad");
  }

  if (opp.isReal) {
    score += 5;
    reasons.push("Fuente verificada en web");
  }

  return {
    matchScore: Math.min(98, Math.max(35, Math.round(score))),
    matchReasons: reasons.slice(0, 3),
    proximityScore: prox,
  };
}

export function rankOpportunities(
  items: DiscoveredOpportunity[],
  profile: UserMatchProfile
): DiscoveredOpportunity[] {
  return [...items].sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return (b.proximityScore || 0) - (a.proximityScore || 0);
  });
}

export const FOR_YOU_MIN_SCORE = 70;
export const FOR_YOU_DEFAULT_LIMIT = 6;
