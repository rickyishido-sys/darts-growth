"use client";

import { motion } from "framer-motion";
import type { HitImageAnalysis } from "@/types";

/**
 * Visualises detected impacts on a stylised board: all hits as faint dots,
 * the mean position highlighted, and an arrow showing the overall bias.
 */
export function BiasIndicator({
  analysis,
  size = 132,
}: {
  analysis: HitImageAnalysis;
  size?: number;
}) {
  const c = size / 2;
  const r = c - 6;
  const ax = c + analysis.averageX * r;
  const ay = c - analysis.averageY * r; // +y = up

  return (
    <svg width={size} height={size} className="shrink-0">
      <defs>
        <radialGradient id="boardBg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#11161f" />
          <stop offset="100%" stopColor="#05070a" />
        </radialGradient>
      </defs>
      <circle cx={c} cy={c} r={r} fill="url(#boardBg)" stroke="rgba(255,255,255,0.14)" />
      <circle cx={c} cy={c} r={r * 0.62} fill="none" stroke="rgba(255,255,255,0.08)" />
      <circle cx={c} cy={c} r={r * 0.12} fill="none" stroke="rgba(255,255,255,0.18)" />
      <line x1={c} y1={c - r} x2={c} y2={c + r} stroke="rgba(255,255,255,0.06)" />
      <line x1={c - r} y1={c} x2={c + r} y2={c} stroke="rgba(255,255,255,0.06)" />

      {/* detected hits */}
      {analysis.detectedHits.map((p) => (
        <circle
          key={p.id}
          cx={c + p.normalizedX * r}
          cy={c - p.normalizedY * r}
          r={2}
          fill="#f87171"
          opacity={0.55}
        />
      ))}

      {/* bias arrow */}
      {analysis.biasDirection !== "center" && (
        <motion.line
          x1={c}
          y1={c}
          x2={ax}
          y2={ay}
          stroke="#22d3ee"
          strokeWidth={2}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6 }}
        />
      )}

      {/* mean position */}
      <motion.circle
        cx={ax}
        cy={ay}
        r={5}
        fill="#22d3ee"
        stroke="#05070a"
        strokeWidth={2}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.3 }}
        style={{ transformOrigin: `${ax}px ${ay}px` }}
      />
    </svg>
  );
}
