"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Briefcase, MapPin } from "lucide-react";

const JOBS = [
  {
    title: "Frontend Developer",
    company: "Tech Cartagena",
    city: "Cartagena",
    remote: true,
    match: 82,
    missing: ["TypeScript avanzado", "Testing con Jest"],
    salary: "$2.5M - $4M COP",
  },
  {
    title: "Diseñador UI/UX Junior",
    company: "Startup Getsemaní",
    city: "Cartagena",
    remote: false,
    match: 76,
    missing: ["Figma avanzado", "Design systems"],
    salary: "A convenir",
  },
  {
    title: "Community Manager Juvenil",
    company: "Jovesolides",
    city: "Cartagena",
    remote: false,
    match: 91,
    missing: [],
    salary: "$1.8M COP",
  },
];

export default function JobsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-white">Empleabilidad IA</h1>
      <p className="text-zinc-400 mt-1">
        Vacantes con match inteligente, habilidades faltantes y roadmaps
      </p>

      <div className="grid gap-4 mt-8">
        {JOBS.map((job) => (
          <Card key={job.title} className="hover:border-violet-500/30 transition-colors">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-violet-400" />
                  {job.title}
                </CardTitle>
                <p className="text-sm text-zinc-500 mt-1">{job.company}</p>
                <p className="text-xs text-zinc-500 flex items-center gap-1 mt-1">
                  <MapPin className="h-3 w-3" />
                  {job.city} {job.remote && "· Remoto"}
                </p>
              </div>
              <Badge variant={job.match >= 85 ? "success" : "default"}>
                {job.match}% Match
              </Badge>
            </CardHeader>
            <CardContent>
              <Progress value={job.match} className="mb-4" />
              {job.missing.length > 0 && (
                <div>
                  <p className="text-xs text-zinc-500 mb-2">Habilidades a reforzar:</p>
                  <div className="flex flex-wrap gap-2">
                    {job.missing.map((s) => (
                      <Badge key={s} variant="warning">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-sm text-zinc-400 mt-3">{job.salary}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-xs text-zinc-600 mt-8 text-center">
        Integración futura: LinkedIn Jobs, Indeed, Wellfound
      </p>
    </div>
  );
}
