"use client";

import { useAppStore } from "@/stores/use-app-store";
import { CARTAGENA_ZONES } from "@/lib/opportunities/cartagena-geo";

const INTEREST_OPTIONS = [
  "liderazgo",
  "tecnología",
  "emprendimiento",
  "participación ciudadana",
  "medio ambiente",
  "arte y cultura",
  "empleabilidad",
  "innovación social",
];

export function ProfileQuickSetup() {
  const profile = useAppStore((s) => s.userProfile);
  const setUserProfile = useAppStore((s) => s.setUserProfile);

  const toggleInterest = (interest: string) => {
    const has = profile.interests.includes(interest);
    setUserProfile({
      interests: has
        ? profile.interests.filter((i) => i !== interest)
        : [...profile.interests, interest],
    });
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-4">
      <p className="text-sm font-medium text-white">Tu zona en Cartagena</p>
      <select
        className="w-full h-10 rounded-xl border border-white/10 bg-[#030712] px-3 text-sm text-white"
        value={profile.neighborhood || "Centro"}
        onChange={(e) => setUserProfile({ neighborhood: e.target.value })}
      >
        {Object.values(CARTAGENA_ZONES).map((z) => (
          <option key={z.name} value={z.name}>
            {z.name}
          </option>
        ))}
      </select>

      <p className="text-sm font-medium text-white">¿Qué te interesa?</p>
      <div className="flex flex-wrap gap-2">
        {INTEREST_OPTIONS.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => toggleInterest(i)}
            className={`rounded-full px-3 py-1 text-xs capitalize transition-colors ${
              profile.interests.includes(i)
                ? "bg-violet-600 text-white"
                : "bg-white/5 text-zinc-400 hover:text-white"
            }`}
          >
            {i}
          </button>
        ))}
      </div>
      <p className="text-[10px] text-zinc-500">
        Usamos esto para el match y el mapa — las oportunidades se buscan en internet en tiempo real.
      </p>
    </div>
  );
}
