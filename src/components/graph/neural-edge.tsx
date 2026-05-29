"use client";

import { useMemo, CSSProperties } from "react";
import { BaseEdge, getBezierPath, type EdgeProps, type Edge } from "@xyflow/react";

type NeuralEdgeData = {
  glowColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  pulseColor?: string;
  isActive?: boolean;
};

export type NeuralEdgeType = Edge<NeuralEdgeData>;

export function NeuralEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  animated,
}: EdgeProps<NeuralEdgeType>) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const glowColor = data?.glowColor || "#8b5cf6";
  const gradientFrom = data?.gradientFrom || glowColor;
  const gradientTo = data?.gradientTo || glowColor;
  const pulseColor = data?.pulseColor || "#ffffff";
  const isActive = data?.isActive || false;

  const gradientId = `edge-grad-${id}`;
  const filterId = `edge-glow-${id}`;

  const lineWidth = isActive ? 3.5 : animated ? 2.5 : 1.5;
  const opacity = isActive ? 1 : animated ? 0.85 : 0.5;

  const pathLength = useMemo(() => {
    const dx = targetX - sourceX;
    const dy = targetY - sourceY;
    return Math.sqrt(dx * dx + dy * dy);
  }, [sourceX, sourceY, targetX, targetY]);

  return (
    <>
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={gradientFrom} stopOpacity={opacity} />
          <stop offset="50%" stopColor={glowColor} stopOpacity={opacity + 0.15} />
          <stop offset="100%" stopColor={gradientTo} stopOpacity={opacity} />
        </linearGradient>

        <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={isActive ? 6 : 3} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <BaseEdge
        id={id}
        path={edgePath}
        style={
          {
            stroke: `url(#${gradientId})`,
            strokeWidth: lineWidth,
            filter: `url(#${filterId})`,
            transition: "all 0.3s ease",
          } as CSSProperties
        }
      />

      {isActive && (
        <circle r="4" fill={pulseColor} opacity="0.9">
          <animateMotion dur="2s" repeatCount="indefinite" path={edgePath} />
          <animate
            attributeName="r"
            values="2;5;2"
            dur="1.2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0.9;0.2;0.9"
            dur="1.2s"
            repeatCount="indefinite"
          />
        </circle>
      )}

      <circle r="2.5" fill={glowColor} opacity="0.6">
        <animateMotion dur={`${pathLength / 80}s`} repeatCount="indefinite" path={edgePath} />
        <animate
          attributeName="opacity"
          values="0.8;0.1;0.8"
          dur={`${pathLength / 60}s`}
          repeatCount="indefinite"
        />
      </circle>
    </>
  );
}

export const edgeTypes = { neural: NeuralEdge };
