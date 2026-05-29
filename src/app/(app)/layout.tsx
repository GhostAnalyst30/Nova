"use client";

import { useEffect } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { useAppStore } from "@/stores/use-app-store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const setUser = useAppStore((s) => s.setUser);

  useEffect(() => {
    setUser({
      id: "demo-user",
      name: "Explorador YouthOS",
      level: 3,
      xp: 1250,
      streak_days: 7,
      onboardingCompleted: true,
    });
  }, [setUser]);

  return (
    <div className="flex min-h-screen bg-[#030712]">
      <AppSidebar />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
