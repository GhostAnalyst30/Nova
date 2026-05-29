"use client";

import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, Filter, RefreshCw, Globe, MapPin, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { OpportunityCard } from "./opportunity-card";
import { OpportunityCityMap } from "@/components/map/opportunity-city-map";
import { useOpportunities } from "@/hooks/use-opportunities";
import type { DiscoveredOpportunity } from "@/types/opportunity";
import { useAppStore } from "@/stores/use-app-store";

type Tab = "forYou" | "all";

export function OpportunitiesExplorer() {
  const { data, loading, error, discover, profile } = useOpportunities();
  const userProfile = useAppStore((s) => s.userProfile);
  const [tab, setTab] = useState<Tab>("forYou");
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    discover(false);
  }, [discover]);

  const list: DiscoveredOpportunity[] = useMemo(() => {
    const base = tab === "forYou" ? data?.forYou || [] : data?.all || [];
    return base.filter((o) => {
      if (filter && o.type !== filter) return false;
      if (
        search &&
        !o.title.toLowerCase().includes(search.toLowerCase()) &&
        !o.description.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tab, data, filter, search]);

  const mapOpportunities = tab === "forYou" ? data?.forYou || [] : (data?.forYou || []).slice(0, 12);

  const types = [
    { value: "", label: "Todas" },
    { value: "convocatoria", label: "Convocatorias" },
    { value: "beca", label: "Becas" },
    { value: "hackathon", label: "Hackathons" },
    { value: "liderazgo", label: "Liderazgo" },
    { value: "mesa_juvenil", label: "Mesas juveniles" },
    { value: "evento", label: "Eventos" },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Globe className="h-7 w-7 text-violet-400" />
              Oportunidades para ti
            </h1>
            <p className="text-zinc-400 mt-1 max-w-xl">
              Buscamos convocatorias reales en internet, las ubicamos en Cartagena y te mostramos
              primero las más convenientes según tu perfil
              {userProfile.neighborhood ? ` · zona ${userProfile.neighborhood}` : ""}.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => discover(true)}
            disabled={loading}
            className="shrink-0"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Buscando en la web..." : "Actualizar búsqueda"}
          </Button>
        </div>
      </motion.div>

      {data?.meta && (
        <p className="text-xs text-zinc-500 mt-3 flex flex-wrap items-center gap-2">
          <Sparkles className="h-3 w-3 text-violet-400" />
          {data.meta.total} oportunidades encontradas
          {data.meta.cacheHit && " · caché"}
          {data.meta.sourcesSearched?.length
            ? ` · fuentes: ${data.meta.sourcesSearched.slice(0, 3).join(", ")}`
            : null}
        </p>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          {error}
        </div>
      )}

      {/* Mapa con matches */}
      <div className="mt-8">
        {loading && !data ? (
          <div className="h-[360px] rounded-2xl border border-white/10 glass flex items-center justify-center">
            <p className="text-zinc-400 animate-pulse">Mapeando oportunidades en Cartagena...</p>
          </div>
        ) : (
          <OpportunityCityMap
            opportunities={mapOpportunities}
            userNeighborhood={profile.neighborhood}
            highlightIds={new Set(mapOpportunities.map((o) => o.id))}
            title={
              tab === "forYou"
                ? "Tus mejores matches en la ciudad"
                : "Oportunidades destacadas en el mapa"
            }
          />
        )}
      </div>

      {/* Tabs Para ti / Explorar todo */}
      <div className="mt-8 flex flex-col sm:flex-row gap-4 border-b border-white/10 pb-4">
        <div className="flex rounded-xl bg-white/5 p-1">
          <button
            type="button"
            onClick={() => setTab("forYou")}
            className={`rounded-lg px-5 py-2 text-sm font-medium transition-colors ${
              tab === "forYou"
                ? "bg-violet-600 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Para ti
            {data?.forYou && (
              <span className="ml-2 opacity-70">({data.forYou.length})</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab("all")}
            className={`rounded-lg px-5 py-2 text-sm font-medium transition-colors ${
              tab === "all"
                ? "bg-violet-600 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Explorar todo
            {data?.all && <span className="ml-2 opacity-70">({data.all.length})</span>}
          </button>
        </div>
        <p className="text-xs text-zinc-500 flex items-center gap-1 sm:ml-auto">
          <MapPin className="h-3 w-3" />
          {tab === "forYou"
            ? "Ordenadas por compatibilidad, cercanía e intereses"
            : "Todas las oportunidades encontradas en la web"}
        </p>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            className="pl-10"
            placeholder="Filtrar en resultados..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Filter className="h-4 w-4 text-zinc-500 shrink-0" />
          {types.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setFilter(t.value)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm transition-colors ${
                filter === t.value
                  ? "bg-violet-500/30 text-violet-300"
                  : "bg-white/5 text-zinc-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "forYou" && list.length === 0 && !loading && (
        <p className="text-center text-zinc-500 py-12">
          No hay matches altos con los filtros actuales. Prueba &quot;Explorar todo&quot; o actualiza
          tu perfil en onboarding.
        </p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        {list.map((o, i) => (
          <div key={o.id} className="relative">
            <OpportunityCard
              title={o.title}
              organization={o.organization}
              city={o.city}
              neighborhood={o.neighborhood}
              type={o.type}
              matchScore={o.matchScore}
              daysLeft={o.daysLeft}
              description={o.description}
              url={o.url}
              index={i}
            />
            {o.matchReasons?.[0] && (
              <p className="text-[10px] text-violet-400/80 mt-1 px-1">{o.matchReasons[0]}</p>
            )}
            <p className="text-[10px] text-zinc-600 mt-0.5 px-1 truncate">
              Fuente: {o.sourceName}
            </p>
          </div>
        ))}
      </div>

      {loading && data && (
        <p className="text-center text-zinc-500 text-sm py-4 animate-pulse">
          Actualizando resultados...
        </p>
      )}
    </div>
  );
}
