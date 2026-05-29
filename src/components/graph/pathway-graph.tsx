"use client";

import { useMemo, useEffect, useState, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Brain, Target, MapPin, GraduationCap, Briefcase, CalendarDays, Users, Heart } from "lucide-react";
import { useAppStore } from "@/stores/use-app-store";
import { CARTAGENA_OPPORTUNITIES, CARTAGENA_FOUNDATIONS, MAP_ZONES } from "@/data/seed-opportunities";
import { edgeTypes } from "@/components/graph/neural-edge";
import type { NeuralEdgeType } from "@/components/graph/neural-edge";

const COLORS = {
  person: { bg: "from-violet-600 to-fuchsia-500", border: "border-fuchsia-400/50", glow: "shadow-fuchsia-500/30", edge: "#a855f7" },
  passion: { bg: "from-rose-600 to-pink-500", border: "border-rose-400/50", glow: "shadow-rose-500/30", edge: "#ec4899" },
  skill: { bg: "from-cyan-600 to-blue-500", border: "border-cyan-400/50", glow: "shadow-cyan-500/30", edge: "#06b6d4" },
  beca: { bg: "from-emerald-600 to-teal-500", border: "border-emerald-400/50", glow: "shadow-emerald-500/30", edge: "#10b981" },
  empleo: { bg: "from-amber-600 to-orange-500", border: "border-amber-400/50", glow: "shadow-amber-500/30", edge: "#f59e0b" },
  evento: { bg: "from-purple-600 to-violet-500", border: "border-purple-400/50", glow: "shadow-purple-500/30", edge: "#a855f7" },
  liderazgo: { bg: "from-sky-600 to-indigo-500", border: "border-sky-400/50", glow: "shadow-sky-500/30", edge: "#38bdf8" },
  barrio: { bg: "from-zinc-700 to-zinc-600", border: "border-zinc-500/50", glow: "shadow-zinc-500/20", edge: "#71717a" },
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
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2.5 !h-2.5 !bg-white/80 !border-violet-400"
      />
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
      <Handle
        type="source"
        position={Position.Right}
        className="!w-2.5 !h-2.5 !bg-white/80 !border-cyan-400"
      />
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

function getGlowForNodeType(nodeType: string): string {
  return COLORS[nodeType as keyof typeof COLORS]?.edge || "#8b5cf6";
}

export function PathwayGraph({ className }: PathwayGraphProps) {
  const user = useAppStore((s) => s.user);
  const [activeCluster, setActiveCluster] = useState<string | null>(null);
  const [animatedEdgeIds, setAnimatedEdgeIds] = useState<Set<string>>(new Set());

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
        type: "neural",
        animated: true,
        data: {
          glowColor: "#ec4899",
          gradientFrom: "#a855f7",
          gradientTo: "#ec4899",
          pulseColor: "#f9a8d4",
        },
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
        type: "neural",
        animated: true,
        data: {
          glowColor: "#06b6d4",
          gradientFrom: "#a855f7",
          gradientTo: "#06b6d4",
          pulseColor: "#67e8f9",
        },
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
        const fromColor = getGlowForNodeType(
          (nodes.find((n) => n.id === middleNodeId)?.data as unknown as ExtendedNodeData)?.nodeType || ""
        );
        const toColor = getGlowForNodeType(nt);
        edges.push({
          id: eid(),
          source: middleNodeId,
          target: nid,
          type: "neural",
          animated: false,
          data: {
            glowColor: "#8b5cf6",
            gradientFrom: fromColor,
            gradientTo: toColor,
            pulseColor: "#c4b5fd",
          },
        });
      }

      const directEdgeId = `direct_${nid}`;
      const directColor = getGlowForNodeType(nt);
      edges.push({
        id: directEdgeId,
        source: "person",
        target: nid,
        type: "neural",
        animated: false,
        data: {
          glowColor: "#6b7280",
          gradientFrom: "#a855f7",
          gradientTo: directColor,
          pulseColor: "#a78bfa",
          isActive: false,
        },
      });
    });

    const zoneCols = 2;
    MAP_ZONES.forEach((zone) => {
      const nid = id();
      const zoneIdx = MAP_ZONES.indexOf(zone);
      const col = zoneIdx % zoneCols;
      const row = Math.floor(zoneIdx / zoneCols);
      const zoneCount = MAP_ZONES.length;
      const rowsForZones = Math.ceil(zoneCount / zoneCols);
      const zoneGridStartY = centerY - ((rowsForZones - 1) * 110) / 2;
      nodes.push({
        id: nid,
        type: "pathway",
        position: {
          x: centerX + 520 + col * 220,
          y: zoneGridStartY + row * 110,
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
              type: "neural",
              animated: true,
              data: {
                glowColor: zone.color,
                gradientFrom: getGlowForNodeType(
                  (oppNode.data as unknown as ExtendedNodeData)?.nodeType || ""
                ),
                gradientTo: zone.color,
                pulseColor: "#ffffff",
              },
            });
          }
        }
      });
    });

    const foundersCols = 2;
    CARTAGENA_FOUNDATIONS.forEach((lead) => {
      const nid = id();
      const fIdx = CARTAGENA_FOUNDATIONS.indexOf(lead);
      const fCol = fIdx % foundersCols;
      const fRow = Math.floor(fIdx / foundersCols);
      nodes.push({
        id: nid,
        type: "pathway",
        position: {
          x: centerX + 520 + fCol * 220,
          y: centerY + 280 + fRow * 90,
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
        type: "neural",
        animated: false,
        data: {
          glowColor: "#38bdf8",
          gradientFrom: "#a855f7",
          gradientTo: "#38bdf8",
          pulseColor: "#7dd3fc",
        },
      });
    });

    return { nodes, edges };
  }, [user]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const triggerClusterAnimation = useCallback(
    (clusterId: string) => {
      setActiveCluster(clusterId);
      const newAnimated = new Set(animatedEdgeIds);

      edges.forEach((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);
        const sourceType = (sourceNode?.data as unknown as ExtendedNodeData | undefined)?.nodeType;
        const targetType = (targetNode?.data as unknown as ExtendedNodeData | undefined)?.nodeType;
        if (sourceType === clusterId || targetType === clusterId) {
          newAnimated.add(edge.id);
        }
      });

      setAnimatedEdgeIds(newAnimated);
      setEdges((eds) =>
        eds.map((e) => {
          const shouldActivate = newAnimated.has(e.id);
          const baseData = (e as NeuralEdgeType).data || {};
          return {
            ...e,
            animated: shouldActivate || e.animated,
            data: {
              ...baseData,
              isActive: shouldActivate || baseData.isActive,
            },
          };
        })
      );

      setTimeout(() => {
        setEdges((eds) =>
          eds.map((e) => {
            const wasPreviouslyAnimated = animatedEdgeIds.has(e.id);
            const baseData = (e as NeuralEdgeType).data || {};
            return {
              ...e,
              animated: wasPreviouslyAnimated || e.animated,
              data: {
                ...baseData,
                isActive: wasPreviouslyAnimated || baseData.isActive,
              },
            };
          })
        );
        setActiveCluster(null);
      }, 4000);
    },
    [edges, nodes, animatedEdgeIds, setEdges]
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

      <div className="h-[800px] w-full rounded-2xl border border-white/10 overflow-hidden glass relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView
          proOptions={{ hideAttribution: true }}
          className="bg-[#030712]"
          defaultEdgeOptions={{
            type: "neural",
          }}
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
              Conexiones activas de{" "}
              {CLUSTERS.find((c) => c.id === activeCluster)?.label || activeCluster}
              <span className="ml-1.5 text-violet-400/60">— pulsos neuronales</span>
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
        <span>{nodes.length} nodos · {edges.length} sinapsis</span>
      </div>
    </div>
  );
}
