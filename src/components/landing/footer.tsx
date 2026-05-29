import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-12 px-6">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 text-white font-semibold">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500">
            <Sparkles className="h-4 w-4" />
          </div>
          YouthOS
        </div>
        <p className="text-sm text-zinc-500 text-center">
          Ecosistema inteligente para juventudes · Cartagena, Colombia · Genius Fest 2026
        </p>
        <div className="flex gap-6 text-sm text-zinc-400">
          <Link href="/login" className="hover:text-white transition-colors">
            Acceso
          </Link>
          <Link href="/register" className="hover:text-white transition-colors">
            Registro
          </Link>
          <a href="#ecosistema" className="hover:text-white transition-colors">
            Ecosistema
          </a>
        </div>
      </div>
    </footer>
  );
}
