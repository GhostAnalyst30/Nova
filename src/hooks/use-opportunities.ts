"use client";

import { useCallback, useState } from "react";
import type { DiscoverResponse, UserMatchProfile } from "@/types/opportunity";
import { useAppStore } from "@/stores/use-app-store";

export function useOpportunities() {
  const profile = useAppStore((s) => s.userProfile);
  const [data, setData] = useState<DiscoverResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const discover = useCallback(
    async (refresh = false) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/opportunities/discover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...profile,
            refresh,
            forYouLimit: 8,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Error al buscar");
        setData(json);
        return json as DiscoverResponse;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Error de conexión";
        setError(msg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [profile]
  );

  return { data, loading, error, discover, profile };
}

export function buildProfileFromStore(): UserMatchProfile {
  const p = useAppStore.getState().userProfile;
  return (
    p || {
      interests: ["liderazgo", "tecnología", "participación"],
      neighborhood: "Centro",
    }
  );
}
