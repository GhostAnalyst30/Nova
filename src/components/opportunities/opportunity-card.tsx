"use client";

import { motion } from "framer-motion";
import { MapPin, Clock, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatMatchScore } from "@/lib/utils";

const TYPE_EMOJI: Record<string, string> = {
  liderazgo: "🌱",
  hackathon: "⚡",
  mesa_juvenil: "🏛️",
  beca: "🎓",
  coworking: "💼",
  bootcamp: "📚",
  convocatoria: "📢",
  evento: "🎉",
  emprendimiento: "🚀",
};

interface OpportunityCardProps {
  title: string;
  organization?: string | null;
  city: string;
  neighborhood?: string | null;
  type: string;
  matchScore: number;
  daysLeft?: number | null;
  description?: string;
  url?: string | null;
  index?: number;
}

export function OpportunityCard({
  title,
  organization,
  city,
  neighborhood,
  type,
  matchScore,
  daysLeft,
  description,
  url,
  index = 0,
}: OpportunityCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="hover:border-violet-500/40 transition-all group cursor-pointer h-full">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <span className="text-2xl">{TYPE_EMOJI[type] || "✨"}</span>
            <Badge variant={matchScore >= 85 ? "success" : "default"}>
              Match: {formatMatchScore(matchScore)}
            </Badge>
          </div>
          <CardTitle className="text-base mt-2 group-hover:text-violet-300 transition-colors">
            {title}
          </CardTitle>
          {organization && (
            <p className="text-xs text-zinc-500">{organization}</p>
          )}
        </CardHeader>
        <CardContent>
          {description && (
            <p className="text-sm text-zinc-400 line-clamp-2 mb-3">{description}</p>
          )}
          <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {neighborhood ? `${neighborhood}, ` : ""}
              {city}
            </span>
            {daysLeft != null && daysLeft > 0 && (
              <span className="flex items-center gap-1 text-amber-400">
                <Clock className="h-3 w-3" />
                Cierra en {daysLeft} día{daysLeft !== 1 ? "s" : ""}
              </span>
            )}
          </div>
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
              onClick={(e) => e.stopPropagation()}
            >
              Ver más <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
