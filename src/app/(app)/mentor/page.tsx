import { MentorChat } from "@/components/mentor/mentor-chat";

export default function MentorPage() {
  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto h-[calc(100vh-2rem)]">
      <h1 className="text-2xl font-bold text-white mb-2">Mentor IA</h1>
      <p className="text-zinc-400 mb-6">
        Tu coworker inteligente — rutas profesionales, oportunidades y productividad
      </p>
      <div className="h-[calc(100%-6rem)]">
        <MentorChat className="h-full" />
      </div>
    </div>
  );
}
