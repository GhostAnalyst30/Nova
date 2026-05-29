import { ParticlesBackground } from "@/components/landing/particles-background";
import { Navbar } from "@/components/landing/navbar";
import { HeroSection } from "@/components/landing/hero-section";
import { EcosystemSection } from "@/components/landing/ecosystem-section";
import { StatsSection } from "@/components/landing/stats-section";
import { TestimonialsSection } from "@/components/landing/testimonials-section";
import { CTASection } from "@/components/landing/cta-section";
import { Footer } from "@/components/landing/footer";

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#030712]">
      <ParticlesBackground />
      <Navbar />
      <HeroSection />
      <EcosystemSection />
      <StatsSection />
      <TestimonialsSection />
      <CTASection />
      <Footer />
    </main>
  );
}
