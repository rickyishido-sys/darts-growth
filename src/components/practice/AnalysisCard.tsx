"use client";

import { motion } from "framer-motion";
import { Sparkles, Info, Crosshair, MoveHorizontal } from "lucide-react";
import type { HitImageAnalysis } from "@/types";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  ANALYSIS_DISCLAIMER,
  BIAS_LABEL,
  offsetLabel,
  spreadDescription,
} from "@/lib/imageAnalysis";
import { BiasIndicator } from "./BiasIndicator";

function scoreColor(score: number): string {
  if (score >= 70) return "#34d399";
  if (score >= 45) return "#22d3ee";
  if (score >= 30) return "#f5c451";
  return "#f87171";
}

export function AnalysisCard({ analysis }: { analysis: HitImageAnalysis }) {
  const ox = offsetLabel(analysis.averageX);
  const oy = offsetLabel(analysis.averageY);
  const color = scoreColor(analysis.groupingScore);
  const spread = spreadDescription(analysis.spreadX, analysis.spreadY);

  return (
    <GlassCard strong className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-400/15">
            <Crosshair className="h-4 w-4 text-cyan-300" />
          </span>
          <p className="text-sm font-bold text-foreground">着弾解析</p>
        </div>
        <span className="rounded-full bg-amber-300/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200 ring-1 ring-amber-300/30">
          Beta
        </span>
      </div>

      {/* Grouping score + board */}
      <div className="flex items-center gap-4">
        <BiasIndicator analysis={analysis} />
        <div className="flex-1">
          <p className="text-[10px] uppercase tracking-widest text-muted">
            推定グルーピング指数
          </p>
          <div className="flex items-baseline gap-1">
            <motion.span
              className="tnum text-5xl font-bold"
              style={{ color }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {analysis.groupingScore}
            </motion.span>
            <span className="text-sm text-muted">/ 100</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full"
              style={{ background: color }}
              initial={{ width: 0 }}
              animate={{ width: `${analysis.groupingScore}%` }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <p className="mt-2 text-[11px] text-muted">
            信頼度 {Math.round(analysis.confidence * 100)}%
          </p>
        </div>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-white/[0.03] p-3 text-center">
          <p className="text-[9px] uppercase tracking-wider text-muted">検出数</p>
          <p className="tnum text-xl font-bold text-foreground">
            {analysis.hitCount}
            <span className="text-xs text-muted">点</span>
          </p>
        </div>
        <div className="rounded-2xl bg-white/[0.03] p-3 text-center">
          <p className="text-[9px] uppercase tracking-wider text-muted">ブレ方向</p>
          <p className="text-sm font-bold text-cyan-300">
            {BIAS_LABEL[analysis.biasDirection]}
          </p>
        </div>
        <div className="rounded-2xl bg-white/[0.03] p-3 text-center">
          <p className="text-[9px] uppercase tracking-wider text-muted">傾向</p>
          <p className="flex items-center justify-center gap-1 text-sm font-bold text-violet-300">
            <MoveHorizontal className="h-3.5 w-3.5" />
            {spread}
          </p>
        </div>
      </div>

      {/* Average position */}
      <div className="flex items-center justify-around rounded-2xl bg-white/[0.03] p-3">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-wider text-muted">
            平均位置（横）
          </p>
          <p className="tnum text-lg font-bold text-foreground">
            {analysis.averageX >= 0 ? "右" : "左"} {ox.dir}
            {Math.abs(Number(ox.mag)).toFixed(1)}
          </p>
        </div>
        <div className="h-8 w-px bg-white/10" />
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-wider text-muted">
            平均位置（縦）
          </p>
          <p className="tnum text-lg font-bold text-foreground">
            {analysis.averageY >= 0 ? "上" : "下"} {oy.dir}
            {Math.abs(Number(oy.mag)).toFixed(1)}
          </p>
        </div>
      </div>

      {/* AI comment */}
      <div className="flex items-start gap-2 rounded-2xl bg-gradient-to-br from-cyan-400/10 to-violet-400/10 p-3 ring-1 ring-white/10">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
        <p className="text-sm leading-relaxed text-foreground/90">
          {analysis.comment}
        </p>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300/70" />
        <p>{ANALYSIS_DISCLAIMER}</p>
      </div>
    </GlassCard>
  );
}
