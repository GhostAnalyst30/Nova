"use client";

import { useEffect } from "react";
import Link from "next/link";
import { OpportunityCityMap } from "@/components/map/opportunity-city-map";
import { useOpportunities } from "@/hooks/use-opportunities";
import { SEED_LEADERSHIP } from "@/data/seed-opportunities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function MapPage() {
  const { data, loading, discover, profile } = useOpportunities();

  useEffect(() => {
    discover(false);
  }, [discover]);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Mapa vivo del talento</h1>
          <p className="text-zinc-400 mt-1">
            Convocatorias reales ubicadas en Cartagena — priorizadas para tu perfil
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/opportunities">
            Ver listado completo <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </div>

      <div className="mt-8">
        {loading && !data ? (
          <div className="h-[400px] rounded-2xl border border-white/10 flex items-center justify-center text-zinc-500">
            Cargando mapa desde la web...
          </div>
        ) : (
          <OpportunityCityMap
            opportunities={data?.forYou || []}
            userNeighborhood={profile.neighborhood}
          />
        )}
      </div>

      <h2 className="text-lg font-semibold text-white mt-12 mb-4">
        Espacios de liderazgo e innovación (referencia local)
      </h2>
      <div className="grid sm:grid-cols-3 gap-4">
        {SEED_LEADERSHIP.map((org) => (
          <Card key={org.name}>
            <CardHeader>
              <CardTitle className="text-base">{org.name}</CardTitle>
              <p className="text-xs text-zinc-500">{org.neighborhood}</p>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-400 line-clamp-2">{org.description}</p>
              {org.website && (
                <a
                  href={org.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-violet-400 mt-2 inline-block hover:underline"
                >
                  Visitar sitio
                </a>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
