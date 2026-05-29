"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Demo: redirige sin Supabase configurado
    router.push("/onboarding");
    setLoading(false);
  };

  const handleDemo = () => router.push("/dashboard");

  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center p-6 bg-grid">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 mb-2">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <CardTitle>Bienvenido de vuelta</CardTitle>
          <CardDescription>Accede a tu ecosistema YouthOS</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Entrando..." : "Iniciar sesión"}
            </Button>
          </form>
          <Button variant="outline" className="w-full mt-3" onClick={handleDemo}>
            Explorar demo sin cuenta
          </Button>
          <p className="text-center text-sm text-zinc-500 mt-4">
            ¿No tienes cuenta?{" "}
            <Link href="/register" className="text-violet-400 hover:underline">
              Regístrate
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
