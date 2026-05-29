"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Target,
  Briefcase,
  TrendingUp,
  Bot,
  GitBranch,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { OpportunityCityMap } from "@/components/map/opportunity-city-map";
import { useAppStore } from "@/stores/use-app-store";
import { useOpportunities } from "@/hooks/use-opportunities";

export default function DashboardPage() {
  const user = useAppStore((s) => s.user);
  const userProfile = useAppStore((s) => s.userProfile);
  const { data, discover, loading } = useOpportunities();

  useEffect(() => {
    discover(false);
  }, [discover]);

  const forYou = data?.forYou?.slice(0, 2) || [];
  const mapPreview = data?.forYou?.slice(0, 5) || [];

  const stats = [
    {
      label: "Matches para ti",
      value: String(data?.forYou?.length ?? "—"),
      icon: Target,
      color: "text-violet-400",
    },
    {
      label: "En la web hoy",
      value: String(data?.meta?.total ?? "—"),
      icon: Briefcase,
      color: "text-cyan-400",
    },
    {
      label: "Tu zona",
      value: userProfile.neighborhood || "Cartagena",
      icon: MapPin,
      color: "text-emerald-400",
    },
    {
      label: "Racha",
      value: `${user?.streak_days ?? 7} días`,
      icon: TrendingUp,
      color: "text-amber-400",
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white">
          Hola, {user?.name?.split(" ")[0] || "explorador"} 👋
        </h1>
        <p className="text-zinc-400 mt-1">
          Oportunidades reales cerca de ti — primero lo que más te conviene
        </p>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card>
              <CardContent className="pt-6">
                <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
                <p className="text-2xl font-bold text-white truncate">{s.value}</p>
                <p className="text-xs text-zinc-500 mt-1">{s.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="mt-8 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Mapa · Tus mejores matches</CardTitle>
          <Link href="/opportunities" className="text-sm text-violet-400 flex items-center gap-1">
            Ver todas <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
        <CardContent className="p-0 pb-4">
          {loading && !data ? (
            <div className="h-[280px] flex items-center justify-center text-zinc-500 text-sm">
              Buscando oportunidades en internet...
            </div>
          ) : (
            <OpportunityCityMap
              opportunities={mapPreview}
              userNeighborhood={userProfile.neighborhood}
              className="rounded-none border-0 border-t border-white/10 min-h-[280px]"
            />
          )}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Top para ti (web real)</CardTitle>
              <Link href="/opportunities" className="text-sm text-violet-400 flex items-center gap-1">
                Explorar todo <ArrowRight className="h-4 w-4" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                {forYou.length ? (
                  forYou.map((o, i) => (
                    <OpportunityCard
                      key={o.id}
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
                  ))
                ) : (
                  <p className="text-zinc-500 text-sm col-span-2 py-4">
                    {loading ? "Cargando..." : "Actualiza la búsqueda en Oportunidades"}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tu perfil de match</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {userProfile.interests.slice(0, 4).map((i) => (
                <Badge key={i} variant="outline">
                  {i}
                </Badge>
              ))}
              <p className="text-xs text-zinc-500 pt-2">
                Barrio: {userProfile.neighborhood || "Cartagena"}
              </p>
              <Link href="/onboarding" className="text-xs text-violet-400 hover:underline">
                Actualizar perfil
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Progreso del roadmap</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-400 mb-3">Desarrollador Full Stack</p>
              <Progress value={42} />
              <p className="text-xs text-zinc-500 mt-2">42% completado</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Acciones rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { href: "/mentor", icon: Bot, label: "Hablar con mentor IA" },
                { href: "/map", icon: MapPin, label: "Mapa de oportunidades" },
                { href: "/graph", icon: GitBranch, label: "Explorar grafo" },
              ].map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
                >
                  <a.icon className="h-4 w-4 text-violet-400" />
                  {a.label}
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
