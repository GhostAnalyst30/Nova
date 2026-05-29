import { MentorChat } from "@/components/mentor/mentor-chat";
import { ProfileQuickSetup } from "@/components/onboarding/profile-quick-setup";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-[#030712] p-6">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-8 pt-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 mb-4">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Conozcámonos</h1>
            <p className="text-zinc-400 mt-2 text-sm">
              Conversación con IA + tu zona e intereses para encontrar convocatorias reales cerca de ti.
            </p>
          </div>
          <ProfileQuickSetup />
          <Button asChild className="w-full">
            <Link href="/opportunities">Ver mis oportunidades en el mapa</Link>
          </Button>
        </div>
        <div className="lg:col-span-3">
          <MentorChat type="onboarding" className="min-h-[520px]" />
          <div className="mt-4 text-center">
            <Button variant="ghost" asChild>
              <Link href="/dashboard">Ir al dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
