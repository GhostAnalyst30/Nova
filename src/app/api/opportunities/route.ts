import { NextResponse } from "next/server";
import { discoverOpportunities } from "@/lib/opportunities/discover";
import type { UserMatchProfile } from "@/types/opportunity";

/** @deprecated Usar /api/opportunities/discover — redirige al descubrimiento web */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("mode") || "forYou";

  const profile: UserMatchProfile = {
    interests:
      searchParams.get("interests")?.split(",").filter(Boolean) || [
        "liderazgo",
        "tecnología",
      ],
    neighborhood: searchParams.get("neighborhood") || undefined,
    passions: searchParams.get("passions") || undefined,
  };

  const refresh = searchParams.get("refresh") === "true";

  try {
    const result = await discoverOpportunities(profile, {
      refresh,
      forYouLimit: mode === "all" ? 100 : 6,
    });

    const opportunities = mode === "all" ? result.all : result.forYou;

    return NextResponse.json({
      opportunities,
      forYou: result.forYou,
      all: result.all,
      meta: result.meta,
      total: opportunities.length,
    });
  } catch (error) {
    console.error("Opportunities GET:", error);
    return NextResponse.json(
      { error: "Error al cargar oportunidades", opportunities: [], forYou: [], all: [] },
      { status: 500 }
    );
  }
}
