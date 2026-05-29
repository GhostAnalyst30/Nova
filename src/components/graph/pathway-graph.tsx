"use client";

import { useMemo, useEffect, useState, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Brain, Target, MapPin, GraduationCap, Briefcase, CalendarDays, Users, Heart } from "lucide-react";
import { useAppStore } from "@/stores/use-app-store";
import { CARTAGENA_OPPORTUNITIES, CARTAGENA_FOUNDATIONS, MAP_ZONES } from "@/data/seed-opportunities";

const COLORS = {
  person: { bg: "from-violet-600 to-fuchsia-500", border: "border-fuchsia-400/50", glow: "shadow-fuchsia-500/30" },
  passion: { bg: "from-rose-600 to-pink-500", border: "border-rose-400/50", glow: "shadow-rose-500/30" },
  skill: { bg: "from-cyan-600 to-blue-500", border: "border-cyan-400/50", glow: "shadow-cyan-500/30" },
  beca: { bg: "from-emerald-600 to-teal-500", border: "border-emerald-400/50", glow: "shadow-emerald-500/30" },
  empleo: { bg: "from-amber-600 to-orange-500", border: "border-amber-400/50", glow: "shadow-amber-500/30" },
  evento: { bg: "from-purple-600 to-violet-500", border: "border-purple-400/50", glow: "shadow-purple-500/30" },
  liderazgo: { bg: "from-sky-600 to-indigo-500", border: "border-sky-400/50", glow: "shadow-sky-500/30" },
  barrio: { bg: "from-zinc-700 to-zinc-600", border: "border-zinc-500/50", glow: "shadow-zinc-500/20" },
};

const ICONS: Record<string, React.ReactElement> = {
  persona: <Brain className="h-5 w-5" />,
  pasion: <Heart className="h-5 w-5" />,
  habilidad: <Target className="h-5 w-5" />,
  beca: <GraduationCap className="h-5 w-5" />,
  empleo: <Briefcase className="h-5 w-5" />,
  evento: <CalendarDays className="h-5 w-5" />,
  liderazgo: <Users className="h-5 w-5" />,
  barrio: <MapPin className="h-5 w-5" />,
};

function PathwayNode({ data }: { data: ExtendedNodeData }) {
  const [hovered, setHovered] = useState(false);
  const colors = COLORS[data.nodeType as keyof typeof COLORS] || COLORS.skill;

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      animate={{
        scale: hovered ? 1.08 : 1,
        boxShadow: hovered
          ? `0 0 30px rgba(139, 92, 246, 0.4)`
          : `0 0 10px rgba(139, 92, 246, 0.1)`,
      }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`rounded-xl border px-4 py-3 min-w-[120px] text-center text-sm font-medium shadow-lg bg-gradient-to-br ${colors.bg} ${colors.border} ${colors.glow} cursor-pointer`}
    >
      <div className="flex items-center justify-center gap-2">
        {data.icon}
        <span className="text-white">{data.label}</span>
      </div>
      {data.description && hovered && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="text-xs text-white/70 mt-2 max-w-[160px]"
        >
          {data.description}
        </motion.p>
      )}
    </motion.div>
  );
}

const nodeTypes = { pathway: PathwayNode };

interface ExtendedNodeData {
  label: string;
  nodeType: string;
  icon: React.ReactNode;
  description?: string;
}

interface PathwayGraphProps {
  className?: string;
}

const CLUSTERS = [
  { id: "beca", label: "Becas", icon: <GraduationCap className="h-4 w-4" />, color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
  { id: "empleo", label: "Empleos", icon: <Briefcase className="h-4 w-4" />, color: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  { id: "evento", label: "Eventos", icon: <CalendarDays className="h-4 w-4" />, color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  { id: "liderazgo", label: "Liderazgo", icon: <Users className="h-4 w-4" />, color: "bg-sky-500/20 text-sky-400 border-sky-500/30" },
  { id: "skill", label: "Habilidades", icon: <Target className="h-4 w-4" />, color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30" },
];

export function PathwayGraph({ className }: PathwayGraphProps) {
  const user = useAppStore((s) => s.user);
  const [activeCluster, setActiveCluster] = useState<string | null>(null);
  const [animatedEdges, setAnimatedEdges] = useState<Set<string>>(new Set());

  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    const userPassions = user?.name
      ? ["Liderazgo juvenil", "Tecnología e innovación", "Emprendimiento social", "Participación ciudadana"]
      : [];

    const userSkills = user?.level
      ? ["Trabajo en equipo", "Pensamiento crítico", "Creatividad", "Comunicación"]
      : [];
    let idCounter = 0;
    const id = () => `n${idCounter++}`;
    const eid = () => `e${idCounter++}`;

    const centerX = 500;
    const centerY = 300;

    nodes.push({
      id: "person",
      type: "pathway",
      position: { x: centerX - 80, y: centerY - 50 },
      data: {
        label: user?.name?.split(" ")[0] || "Tú",
        nodeType: "person",
        icon: ICONS.persona,
        description: `${user?.level ? `Nivel ${user.level}` : "Explorador"} · ${user?.xp || 0} XP`,
      },
    });

    const passionPositions = [
      { x: centerX - 350, y: centerY - 180 },
      { x: centerX - 350, y: centerY - 60 },
      { x: centerX - 350, y: centerY + 60 },
      { x: centerX - 350, y: centerY + 180 },
    ];

    userPassions.forEach((passion, i) => {
      const nid = id();
      nodes.push({
        id: nid,
        type: "pathway",
        position: passionPositions[i] || { x: centerX - 350, y: centerY - 180 + i * 80 },
        data: {
          label: passion,
          nodeType: "passion",
          icon: ICONS.pasion,
        },
      });
      edges.push({
        id: eid(),
        source: "person",
        target: nid,
        animated: true,
        style: { stroke: "#ec4899", strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#ec4899" },
      });
    });

    const skillPositions = [
      { x: centerX - 350, y: centerY - 180 },
      { x: centerX - 350, y: centerY - 60 },
      { x: centerX - 350, y: centerY + 60 },
      { x: centerX - 350, y: centerY + 180 },
    ];

    userSkills.forEach((skill, i) => {
      const nid = id();
      nodes.push({
        id: nid,
        type: "pathway",
        position: skillPositions[i] || { x: centerX - 350, y: centerY - 180 + i * 80 },
        data: {
          label: skill,
          nodeType: "skill",
          icon: ICONS.habilidad,
        },
      });
      edges.push({
        id: eid(),
        source: "person",
        target: nid,
        animated: true,
        style: { stroke: "#06b6d4", strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#06b6d4" },
      });
    });

    const oportunidadPositions = [
      { x: centerX + 250, y: centerY - 250 },
      { x: centerX + 250, y: centerY - 140 },
      { x: centerX + 250, y: centerY - 30 },
      { x: centerX + 250, y: centerY + 80 },
      { x: centerX + 250, y: centerY + 190 },
      { x: centerX + 250, y: centerY + 300 },
    ];

    CARTAGENA_OPPORTUNITIES.forEach((opp, i) => {
      const nid = id();
      const nodeTypeMap: Record<string, string> = {
        liderazgo: "liderazgo",
        hackathon: "evento",
        mesa_juvenil: "liderazgo",
        beca: "beca",
        coworking: "evento",
        bootcamp: "empleo",
      };
      const nt = nodeTypeMap[opp.type] || "evento";

      const typeIconMap: Record<string, React.ReactElement> = {
        beca: ICONS.beca,
        empleo: ICONS.empleo,
        evento: ICONS.evento,
        liderazgo: ICONS.liderazgo,
      };

      nodes.push({
        id: nid,
        type: "pathway",
        position: oportunidadPositions[i] || {
          x: centerX + 250,
          y: centerY - 250 + i * 110,
        },
        data: {
          label: opp.title.length > 28 ? opp.title.slice(0, 26) + "…" : opp.title,
          nodeType: nt,
          icon: typeIconMap[nt] || ICONS.evento,
          description: `${opp.organization} · ${opp.neighborhood || opp.city}`,
        },
      });

      const middleNodeId = i % 2 === 0 && userSkills[i % userSkills.length]
        ? nodes.find((n) => (n.data as unknown as ExtendedNodeData).label === userSkills[i % userSkills.length])?.id
        : nodes.find((n) => (n.data as unknown as ExtendedNodeData).label === userPassions[i % userPassions.length])?.id;

      if (middleNodeId) {
        edges.push({
          id: eid(),
          source: middleNodeId,
          target: nid,
          animated: false,
          style: { stroke: "#8b5cf6", strokeWidth: 1.5, opacity: 0.6 },
          markerEnd: { type: MarkerType.ArrowClosed, color: "#8b5cf6" },
        });
      }

      const directEdgeId = `direct_${nid}`;
      edges.push({
        id: directEdgeId,
        source: "person",
        target: nid,
        animated: false,
        style: { stroke: "#6b7280", strokeWidth: 1, opacity: 0.3, strokeDasharray: "4 4" },
      });
    });

    MAP_ZONES.forEach((zone) => {
      const nid = id();
      nodes.push({
        id: nid,
        type: "pathway",
        position: {
          x: centerX + 550,
          y: centerY - 200 + MAP_ZONES.indexOf(zone) * 130,
        },
        data: {
          label: `${zone.name} · ${zone.label}`,
          nodeType: "barrio",
          icon: ICONS.barrio,
          description: zone.nodes.join(", "),
        },
      });

      CARTAGENA_OPPORTUNITIES.forEach((opp) => {
        if (opp.neighborhood === zone.name) {
          const oppNode = nodes.find((n) => (n.data as unknown as ExtendedNodeData).label.includes(opp.title.slice(0, 20)));
          if (oppNode) {
            edges.push({
              id: eid(),
              source: oppNode.id,
              target: nid,
              animated: true,
              style: { stroke: zone.color, strokeWidth: 1.5 },
              markerEnd: { type: MarkerType.ArrowClosed, color: zone.color },
            });
          }
        }
      });
    });

    CARTAGENA_FOUNDATIONS.forEach((lead) => {
      const nid = id();
      nodes.push({
        id: nid,
        type: "pathway",
        position: {
          x: centerX + 550,
          y: centerY + 50 + CARTAGENA_FOUNDATIONS.indexOf(lead) * 120,
        },
        data: {
          label: lead.name.length > 20 ? lead.name.slice(0, 18) + "…" : lead.name,
          nodeType: "liderazgo",
          icon: ICONS.liderazgo,
          description: lead.focus,
        },
      });

      edges.push({
        id: eid(),
        source: "person",
        target: nid,
        animated: false,
        style: { stroke: "#38bdf8", strokeWidth: 1, opacity: 0.5, strokeDasharray: "3 3" },
      });
    });

    return { nodes, edges };
  }, [user]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const triggerClusterAnimation = useCallback(
    (clusterId: string) => {
      setActiveCluster(clusterId);
      const newAnimated = new Set(animatedEdges);

      edges.forEach((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);
        const sourceType = (sourceNode?.data as unknown as ExtendedNodeData | undefined)?.nodeType;
        const targetType = (targetNode?.data as unknown as ExtendedNodeData | undefined)?.nodeType;
        if (sourceType === clusterId || targetType === clusterId) {
          newAnimated.add(edge.id);
        }
      });

      setAnimatedEdges(newAnimated);
      setEdges((eds) =>
        eds.map((e) => ({
          ...e,
          animated: newAnimated.has(e.id),
          style: newAnimated.has(e.id)
            ? { ...e.style, strokeWidth: 3, opacity: 1 }
            : e.style,
        }))
      );

      setTimeout(() => {
        setEdges((eds) =>
          eds.map((e) => ({
            ...e,
            animated: animatedEdges.has(e.id),
            style: animatedEdges.has(e.id)
              ? e.style
              : { ...e.style, strokeWidth: e.style?.strokeWidth || 1.5, opacity: e.style?.opacity || 0.6 },
          }))
        );
        setActiveCluster(null);
      }, 3000);
    },
    [edges, nodes, animatedEdges, setEdges]
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const randomCluster = CLUSTERS[Math.floor(Math.random() * CLUSTERS.length)];
      triggerClusterAnimation(randomCluster.id);
    }, 6000);

    return () => clearInterval(interval);
  }, [triggerClusterAnimation]);

  return (
    <div className={className}>
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <Sparkles className="h-4 w-4 text-violet-400" />
        <span className="text-sm text-zinc-400">
          Tu red neuronal de oportunidades en Cartagena
        </span>
        <div className="ml-auto flex gap-2">
          {CLUSTERS.map((c) => (
            <motion.button
              key={c.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => triggerClusterAnimation(c.id)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-all ${c.color} ${
                activeCluster === c.id ? "ring-2 ring-white/30 scale-105" : ""
              }`}
            >
              {c.icon}
              {c.label}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="h-[600px] w-full rounded-2xl border border-white/10 overflow-hidden glass relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          proOptions={{ hideAttribution: true }}
          className="bg-[#030712]"
        >
          <Background color="#ffffff08" gap={24} />
          <Controls className="!bg-white/5 !border-white/10 !rounded-xl" />
          <MiniMap
            className="!bg-[#030712] !border-white/10"
            nodeColor={(n) => {
              const colors: Record<string, string> = {
                person: "#a855f7",
                passion: "#ec4899",
                skill: "#06b6d4",
                beca: "#10b981",
                empleo: "#f59e0b",
                evento: "#8b5cf6",
                liderazgo: "#38bdf8",
                barrio: "#71717a",
              };
              return colors[n.data?.nodeType as string] || "#6366f1";
            }}
            maskColor="rgba(3,7,18,0.8)"
          />
        </ReactFlow>

        <AnimatePresence>
          {activeCluster && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-violet-500/20 border border-violet-500/30 px-4 py-2 text-sm text-violet-300 backdrop-blur-sm"
            >
              <Sparkles className="h-4 w-4 inline mr-1.5" />
              Mostrando conexiones de{" "}
              {CLUSTERS.find((c) => c.id === activeCluster)?.label || activeCluster}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-violet-500" /> Tú
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-500" /> Pasiones
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-cyan-500" /> Habilidades
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Becas
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> Empleos
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-purple-500" /> Eventos
          </span>
        </div>
        <span>{nodes.length} nodos · {edges.length} conexiones</span>
      </div>
    </div>
  );
}
