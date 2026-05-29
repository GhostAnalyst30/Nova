"use client";

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  type Node,
  type Edge,
  Handle,
  Position,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion } from "framer-motion";

const nodeTypes = {
  custom: ({ data }: { data: { label: string; type: string } }) => (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="glass rounded-xl px-4 py-2 text-xs font-medium text-white shadow-lg neon-border min-w-[80px] text-center"
    >
      <Handle type="target" position={Position.Left} className="!bg-violet-500 !w-2 !h-2" />
      <span
        className={
          data.type === "goal"
            ? "text-cyan-400"
            : data.type === "opportunity"
              ? "text-emerald-400"
              : "text-violet-300"
        }
      >
        {data.label}
      </span>
      <Handle type="source" position={Position.Right} className="!bg-cyan-500 !w-2 !h-2" />
    </motion.div>
  ),
};

const initialNodes: Node[] = [
  { id: "1", type: "custom", position: { x: 0, y: 80 }, data: { label: "Diseño", type: "skill" } },
  { id: "2", type: "custom", position: { x: 120, y: 40 }, data: { label: "UI/UX", type: "skill" } },
  { id: "3", type: "custom", position: { x: 240, y: 80 }, data: { label: "Frontend", type: "skill" } },
  { id: "4", type: "custom", position: { x: 360, y: 20 }, data: { label: "React", type: "skill" } },
  { id: "5", type: "custom", position: { x: 480, y: 80 }, data: { label: "Startup", type: "goal" } },
  { id: "6", type: "custom", position: { x: 600, y: 40 }, data: { label: "Vacantes", type: "opportunity" } },
];

const initialEdges: Edge[] = [
  { id: "e1-2", source: "1", target: "2", animated: true, style: { stroke: "#8b5cf6" } },
  { id: "e2-3", source: "2", target: "3", animated: true, style: { stroke: "#8b5cf6" } },
  { id: "e3-4", source: "3", target: "4", animated: true, style: { stroke: "#06b6d4" } },
  { id: "e4-5", source: "4", target: "5", animated: true, style: { stroke: "#06b6d4" } },
  { id: "e5-6", source: "5", target: "6", animated: true, style: { stroke: "#22c55e" } },
];

export function HeroGraph() {
  const nodes = useMemo(() => initialNodes, []);
  const edges = useMemo(
    () =>
      initialEdges.map((e) => ({
        ...e,
        markerEnd: { type: MarkerType.ArrowClosed, color: "#8b5cf6" },
      })),
    []
  );

  const onInit = useCallback(() => {}, []);

  return (
    <div className="h-[280px] w-full max-w-2xl rounded-2xl border border-white/10 overflow-hidden glass">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onInit={onInit}
        fitView
        proOptions={{ hideAttribution: true }}
        panOnDrag={false}
        zoomOnScroll={false}
        nodesDraggable={false}
        className="bg-transparent"
      >
        <Background color="#ffffff08" gap={20} />
      </ReactFlow>
    </div>
  );
}
