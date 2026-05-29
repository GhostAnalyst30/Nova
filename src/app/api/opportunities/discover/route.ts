import { NextResponse } from "next/server";
import { discoverOpportunities } from "@/lib/opportunities/discover";
import type { UserMatchProfile } from "@/types/opportunity";
import { getProviderStatus } from "@/lib/ai-providers";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const profile: UserMatchProfile = {
      interests: body.interests?.length
        ? body.interests
        : ["liderazgo", "tecnología", "participación"],
      passions: body.passions,
      neighborhood: body.neighborhood || "Centro",
      leadership_style: body.leadership_style,
      work_preference: body.work_preference,
    };

    const result = await discoverOpportunities(profile, {
      refresh: body.refresh === true,
      forYouLimit: body.forYouLimit ?? 6,
    });

    return NextResponse.json({
      ...result,
      meta: {
        ...result.meta,
        aiProvider: getProviderStatus().active,
      },
    });
  } catch (error) {
    console.error("Discover error:", error);
    return NextResponse.json(
      { error: "No se pudieron buscar oportunidades en la web. Intenta de nuevo." },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const interests = searchParams.get("interests")?.split(",").filter(Boolean) || [
    "liderazgo",
    "tecnología",
  ];
  const neighborhood = searchParams.get("neighborhood") || "Centro";
  const refresh = searchParams.get("refresh") === "true";

  const result = await discoverOpportunities(
    { interests, neighborhood },
    { refresh, forYouLimit: Number(searchParams.get("limit")) || 6 }
  );

  return NextResponse.json(result);
}
