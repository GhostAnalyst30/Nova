"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  Bot,
  Target,
  Map,
  GitBranch,
  Briefcase,
  FileText,
  Presentation,
  Route,
  Users,
  Trophy,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/use-app-store";
import { Progress } from "@/components/ui/progress";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/mentor", icon: Bot, label: "Mentor IA" },
  { href: "/opportunities", icon: Target, label: "Oportunidades" },
  { href: "/map", icon: Map, label: "Mapa vivo" },
  { href: "/graph", icon: GitBranch, label: "Grafo" },
  { href: "/jobs", icon: Briefcase, label: "Empleos" },
  { href: "/roadmaps", icon: Route, label: "Roadmaps" },
  { href: "/cv", icon: FileText, label: "CV IA" },
  { href: "/presentations", icon: Presentation, label: "Presentaciones" },
  { href: "/social", icon: Users, label: "Red social" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);

  const xpProgress = user ? ((user.xp % 500) / 500) * 100 : 0;

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-white/10 bg-[#030712]/90 backdrop-blur-xl h-screen sticky top-0">
      <div className="flex items-center gap-2 p-6 border-b border-white/10">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <span className="font-semibold text-white">
          Youth<span className="text-violet-400">OS</span>
        </span>
      </div>

      {user && (
        <div className="p-4 border-b border-white/10">
          <p className="text-sm font-medium text-white truncate">{user.name}</p>
          <div className="flex items-center gap-2 mt-2">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span className="text-xs text-zinc-400">Nivel {user.level}</span>
            <span className="text-xs text-zinc-500 ml-auto">{user.xp} XP</span>
          </div>
          <Progress value={xpProgress} className="mt-2 h-1.5" />
        </div>
      )}

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-violet-500/20 text-violet-300"
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-zinc-500 hover:text-white hover:bg-white/5"
        >
          <LogOut className="h-4 w-4" />
          Salir
        </Link>
      </div>
    </aside>
  );
}
