import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "YouthOS — Ecosistema IA para juventudes",
  description:
    "Plataforma inteligente de oportunidades, liderazgo juvenil, empleabilidad y crecimiento profesional. Cartagena, Colombia.",
  keywords: [
    "juventud",
    "oportunidades",
    "liderazgo",
    "Cartagena",
    "empleabilidad",
    "IA",
    "participación ciudadana",
  ],
  openGraph: {
    title: "YouthOS — Tu ecosistema de crecimiento juvenil",
    description: "Descubre oportunidades, conecta y crece con mentoría IA.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} dark h-full`}>
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
