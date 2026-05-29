"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { animate, stagger } from "animejs";
import {
  Search, Filter, GraduationCap, Briefcase, Users, CalendarDays,
  Sparkles, MapPin, ExternalLink, ChevronDown, CheckCircle,
  BookOpen, Zap, Target, Globe, ArrowRight, Clock, Building2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CARTAGENA_OPPORTUNITIES, CARTAGENA_UNIVERSITIES, CARTAGENA_FOUNDATIONS } from "@/data/seed-opportunities";

const typeConfig: Record<string, { icon: React.ReactNode; gradient: string; label: string }> = {
  beca: {
    icon: <GraduationCap className="h-4 w-4" />,
    gradient: "from-emerald-600/20 to-teal-600/10 border-emerald-500/30",
    label: "Beca",
  },
  empleo: {
    icon: <Briefcase className="h-4 w-4" />,
    gradient: "from-amber-600/20 to-orange-600/10 border-amber-500/30",
    label: "Empleo",
  },
  liderazgo: {
    icon: <Users className="h-4 w-4" />,
    gradient: "from-sky-600/20 to-indigo-600/10 border-sky-500/30",
    label: "Liderazgo",
  },
  hackathon: {
    icon: <Zap className="h-4 w-4" />,
    gradient: "from-purple-600/20 to-fuchsia-600/10 border-purple-500/30",
    label: "Hackathon",
  },
  formacion: {
    icon: <BookOpen className="h-4 w-4" />,
    gradient: "from-rose-600/20 to-pink-600/10 border-rose-500/30",
    label: "Formación",
  },
  evento: {
    icon: <CalendarDays className="h-4 w-4" />,
    gradient: "from-cyan-600/20 to-blue-600/10 border-cyan-500/30",
    label: "Evento",
  },
};

export default function OpportunitiesPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"oportunidades" | "universidades" | "fundaciones">("oportunidades");
  const opportunitiesRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!opportunitiesRef.current) return;
    animate(opportunitiesRef.current.querySelectorAll(".opportunity-card"), {
      opacity: [0, 1],
      translateY: [30, 0],
      delay: stagger(80, { from: "center" }),
      duration: 600,
      ease: "outCubic",
    });
  }, [filter, search, activeTab]);

  const filtered = CARTAGENA_OPPORTUNITIES.filter(
    (o) =>
      (!filter || o.type === filter) &&
      (!search ||
        o.title.toLowerCase().includes(search.toLowerCase()) ||
        o.description.toLowerCase().includes(search.toLowerCase()) ||
        o.organization.toLowerCase().includes(search.toLowerCase()))
  );

  const types = [
    { value: "", label: "Todas" },
    { value: "beca", label: "Becas" },
    { value: "empleo", label: "Empleo" },
    { value: "liderazgo", label: "Liderazgo" },
    { value: "formacion", label: "Formación" },
    { value: "hackathon", label: "Hackathons" },
    { value: "evento", label: "Eventos" },
  ];

  return (
    <div className="min-h-screen bg-[#030712]">
      <div ref={headerRef} className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-b from-violet-900/20 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="relative p-6 lg:p-8 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 shadow-lg shadow-violet-500/25 animate-float">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-3xl font-bold text-white neon-text">
                    Centro de Oportunidades
                  </h1>
                  <Badge variant="success" className="text-[10px] animate-hologram">
                    {CARTAGENA_OPPORTUNITIES.length} activas
                  </Badge>
                </div>
                <p className="text-zinc-400 mt-1">
                  Convocatorias reales de becas, empleo, formación y liderazgo en Cartagena
                </p>
              </div>
            </div>
          </motion.div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {[
              { id: "oportunidades" as const, icon: <Target className="h-3.5 w-3.5" />, label: "Oportunidades" },
              { id: "universidades" as const, icon: <Building2 className="h-3.5 w-3.5" />, label: `Universidades (${CARTAGENA_UNIVERSITIES.length})` },
              { id: "fundaciones" as const, icon: <Globe className="h-3.5 w-3.5" />, label: `Fundaciones (${CARTAGENA_FOUNDATIONS.length})` },
            ].map((tab) => (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setActiveTab(tab.id); setExpandedId(null); }}
                className={`flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-violet-500/20 border-violet-500/50 text-violet-300 shadow-lg shadow-violet-500/10"
                    : "bg-white/5 border-white/10 text-zinc-400 hover:text-white hover:bg-white/10"
                }`}
              >
                {tab.icon}
                {tab.label}
              </motion.button>
            ))}
          </div>

          {activeTab === "oportunidades" && (
            <div className="mt-4 flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <Input
                  className="pl-10 bg-white/5 border-white/10 focus:border-violet-500/50 focus:ring-violet-500/20"
                  placeholder="Buscar por título, organización o descripción..."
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
                    className={`shrink-0 rounded-full px-4 py-1.5 text-sm transition-all ${
                      filter === t.value
                        ? "bg-violet-500/30 text-violet-300 ring-1 ring-violet-500/50"
                        : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        {activeTab === "oportunidades" && (
          <>
            {filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <Sparkles className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
                <p className="text-zinc-500">No se encontraron oportunidades con esos filtros</p>
              </motion.div>
            ) : (
              <div ref={opportunitiesRef} className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {filtered.map((opp) => {
                    const cfg = typeConfig[opp.type] || typeConfig.evento;
                    const isExpanded = expandedId === opp.id;

                    return (
                      <motion.div
                        key={opp.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="opportunity-card"
                      >
                        <Card
                          className={`relative overflow-hidden transition-all duration-300 cursor-pointer ${
                            isExpanded ? "ring-2 ring-violet-500/50 shadow-lg shadow-violet-500/10" : "hover:ring-1 hover:ring-white/20"
                          }`}
                          onClick={() => setExpandedId(isExpanded ? null : opp.id)}
                        >
                          <div className={`absolute inset-0 bg-gradient-to-br ${cfg.gradient} opacity-60`} />
                          <div className="relative">
                            <CardContent className="p-5">
                              <div className="flex items-start gap-4">
                                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br border ${cfg.gradient}`}>
                                  {cfg.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h3 className="text-base font-semibold text-white truncate">{opp.title}</h3>
                                    <Badge variant="default" className="text-[10px]">{cfg.label}</Badge>
                                    {opp.organizationType && (
                                      <Badge variant="outline" className="text-[10px] text-zinc-400 border-zinc-600">
                                        {opp.organizationType === "alcaldia" ? "🏛️" :
                                         opp.organizationType === "universidad" ? "🎓" :
                                         opp.organizationType === "fundacion" ? "🤝" :
                                         opp.organizationType === "org_internacional" ? "🌐" : "💼"}
                                        {" "}{opp.organizationType === "alcaldia" ? "Distrital" :
                                         opp.organizationType === "universidad" ? "Universidad" :
                                         opp.organizationType === "fundacion" ? "Fundación" :
                                         opp.organizationType === "org_internacional" ? "Internacional" : "Empresa"}
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-sm text-zinc-300 mt-1 line-clamp-2">{opp.description}</p>
                                  <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500">
                                    <span className="flex items-center gap-1">
                                      <Building2 className="h-3 w-3" />
                                      {opp.organization}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      {opp.neighborhood}
                                    </span>
                                    {opp.deadline && (
                                      <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {opp.deadline}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <ChevronDown className={`h-5 w-5 text-zinc-500 transition-transform shrink-0 mt-1 ${isExpanded ? "rotate-180" : ""}`} />
                              </div>

                              <AnimatePresence>
                                {isExpanded && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="overflow-hidden"
                                  >
                                    <div className="border-t border-white/10 mt-4 pt-4 space-y-4">
                                      <div>
                                        <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                                          <CheckCircle className="h-3 w-3 inline mr-1 text-emerald-400" />
                                          Requisitos
                                        </h4>
                                        <ul className="space-y-1">
                                          {opp.requirements.map((req, i) => (
                                            <li key={i} className="text-sm text-zinc-300 flex items-start gap-2">
                                              <span className="text-violet-400 mt-0.5">▸</span>
                                              {req}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>

                                      <div>
                                        <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                                          <Sparkles className="h-3 w-3 inline mr-1 text-amber-400" />
                                          Beneficios
                                        </h4>
                                        <p className="text-sm text-zinc-300">{opp.benefits}</p>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-3 pt-2">
                                        <a
                                          href={opp.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-2 rounded-xl bg-violet-500/20 border border-violet-500/30 px-4 py-2 text-sm text-violet-300 hover:bg-violet-500/30 transition-all"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <ExternalLink className="h-4 w-4" />
                                          Ver convocatoria oficial
                                          <ArrowRight className="h-3 w-3" />
                                        </a>

                                        <div className="flex flex-wrap gap-2">
                                          {opp.tags.slice(0, 4).map((tag) => (
                                            <Badge key={tag} variant="default" className="text-[10px]">
                                              {tag}
                                            </Badge>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </CardContent>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </>
        )}

        {activeTab === "universidades" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CARTAGENA_UNIVERSITIES.map((u, i) => (
              <motion.a
                key={u.name}
                href={u.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="opportunity-card block glass rounded-2xl border border-white/10 p-5 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600/20 to-cyan-600/20 border border-violet-500/20">
                    <Building2 className="h-5 w-5 text-violet-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-violet-300 transition-colors">{u.name}</h3>
                    <p className="text-xs text-zinc-500 flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {u.neighborhood}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>{u.careers} programas</span>
                  <ExternalLink className="h-3 w-3 group-hover:text-violet-400 transition-colors" />
                </div>
              </motion.a>
            ))}
          </motion.div>
        )}

        {activeTab === "fundaciones" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CARTAGENA_FOUNDATIONS.map((f, i) => (
              <motion.a
                key={f.name}
                href={f.url || "#"}
                target={f.url ? "_blank" : undefined}
                rel={f.url ? "noopener noreferrer" : undefined}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`opportunity-card block glass rounded-2xl border border-white/10 p-5 transition-all group ${
                  f.url ? "hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10" : ""
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-600/20 to-rose-600/20 border border-amber-500/20">
                    <Globe className="h-5 w-5 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{f.name}</h3>
                    <p className="text-xs text-zinc-500 flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {f.neighborhood}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-zinc-400">{f.focus}</p>
              </motion.a>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
