"use client";

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Node,
  type Edge,
  Handle,
  Position,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { SKILL_GRAPH_NODES, SKILL_GRAPH_EDGES } from "@/data/seed-opportunities";

const typeColors: Record<string, string> = {
  skill: "border-violet-500/50 bg-violet-500/10 text-violet-300",
  tech: "border-cyan-500/50 bg-cyan-500/10 text-cyan-300",
  goal: "border-fuchsia-500/50 bg-fuchsia-500/10 text-fuchsia-300",
  opportunity: "border-emerald-500/50 bg-emerald-500/10 text-emerald-300",
  leadership: "border-amber-500/50 bg-amber-500/10 text-amber-300",
  event: "border-rose-500/50 bg-rose-500/10 text-rose-300",
};

function SkillNode({ data }: { data: { label: string; type: string } }) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 min-w-[100px] text-center text-sm font-medium shadow-lg ${typeColors[data.type] || typeColors.skill}`}
    >
      <Handle type="target" position={Position.Left} className="!bg-violet-500" />
      {data.label}
      <Handle type="source" position={Position.Right} className="!bg-cyan-500" />
    </div>
  );
}

const nodeTypes = { skill: SkillNode };

export function SkillGraph() {
  const initialNodes: Node[] = useMemo(
    () =>
      SKILL_GRAPH_NODES.map((n) => ({
        id: n.id,
        type: "skill",
        position: n.position,
        data: { label: n.label, type: n.type },
      })),
    []
  );

  const initialEdges: Edge[] = useMemo(
    () =>
      SKILL_GRAPH_EDGES.map((e) => ({
        ...e,
        animated: true,
        style: { stroke: "#8b5cf6" },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#8b5cf6" },
      })),
    []
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div className="h-[600px] w-full rounded-2xl border border-white/10 overflow-hidden glass">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
        className="bg-[#030712]"
      >
        <Background color="#ffffff08" gap={24} />
        <Controls className="!bg-white/5 !border-white/10 !rounded-xl" />
        <MiniMap
          className="!bg-[#030712] !border-white/10"
          nodeColor="#8b5cf6"
          maskColor="rgba(3,7,18,0.8)"
        />
      </ReactFlow>
    </div>
  );
}
