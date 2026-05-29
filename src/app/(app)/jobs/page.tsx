"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, MapPin, ExternalLink, Building2, TrendingUp } from "lucide-react";
import { CARTAGENA_OPPORTUNITIES, CARTAGENA_FOUNDATIONS } from "@/data/seed-opportunities";

const empleos = CARTAGENA_OPPORTUNITIES.filter((o) => o.type === "empleo" || o.type === "formacion").slice(0, 8);

export default function JobsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-600 to-orange-500">
            <Briefcase className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Empleo y formación</h1>
            <p className="text-zinc-400 mt-1">
              Oportunidades laborales, prácticas y programas de formación activos en Cartagena
            </p>
          </div>
        </div>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-amber-400 flex items-center gap-2">
              <Briefcase className="h-4 w-4" /> Vacantes activas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">{empleos.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-emerald-400 flex items-center gap-2">
              <Building2 className="h-4 w-4" /> Fundaciones contratantes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">{CARTAGENA_FOUNDATIONS.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-violet-400 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Tasa de inserción
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">~75%</p>
            <p className="text-xs text-zinc-500 mt-1">Programas con seguimiento</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 mt-6">
        {empleos.map((job, i) => (
          <motion.a
            key={job.id}
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="hover:border-amber-500/30 transition-all group">
              <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
                <div className="min-w-0">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Briefcase className="h-5 w-5 text-amber-400 shrink-0" />
                    <span className="truncate">{job.title}</span>
                  </CardTitle>
                  <p className="text-sm text-zinc-400 mt-1 flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5" /> {job.organization}
                  </p>
                  <p className="text-xs text-zinc-500 flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3" />
                    {job.neighborhood} · {job.city}
                  </p>
                </div>
                <ExternalLink className="h-4 w-4 text-zinc-600 group-hover:text-amber-400 shrink-0 transition-colors" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-300 line-clamp-2">{job.description}</p>
                {job.requirements.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-zinc-500 mb-1">Requisitos:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {job.requirements.slice(0, 3).map((r) => (
                        <Badge key={r} variant="outline" className="text-[10px]">{r}</Badge>
                      ))}
                      {job.requirements.length > 3 && (
                        <span className="text-[10px] text-zinc-600">+{job.requirements.length - 3} más</span>
                      )}
                    </div>
                  </div>
                )}
                <p className="text-xs text-zinc-500 mt-3 flex items-center gap-1">
                  Beneficios: {job.benefits.length > 80 ? job.benefits.slice(0, 80) + "…" : job.benefits}
                </p>
                <p className="text-xs text-zinc-600 mt-2">{job.deadline}</p>
              </CardContent>
            </Card>
          </motion.a>
        ))}
      </div>
    </div>
  );
}
