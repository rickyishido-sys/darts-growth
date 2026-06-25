"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Crosshair, Sparkles, X } from "lucide-react";
import type { PracticeImage } from "@/types";
import { BIAS_LABEL, spreadDescription } from "@/lib/imageAnalysis";
import { AnalysisCard } from "./AnalysisCard";

function scoreColor(score: number): string {
  if (score >= 70) return "#34d399";
  if (score >= 45) return "#22d3ee";
  if (score >= 30) return "#f5c451";
  return "#f87171";
}

export function RecordImageStrip({ images }: { images: PracticeImage[] }) {
  const [open, setOpen] = useState<PracticeImage | null>(null);
  if (!images || images.length === 0) return null;

  return (
    <div className="mt-3 space-y-2">
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {images.map((img) => (
          <button
            key={img.id}
            onClick={() => setOpen(img)}
            className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.dataUrl}
              alt={img.name}
              className="h-full w-full object-cover"
            />
            {img.analysis && (
              <span
                className="absolute bottom-0 left-0 right-0 bg-black/70 py-0.5 text-center text-[9px] font-bold"
                style={{ color: scoreColor(img.analysis.groupingScore) }}
              >
                {img.analysis.groupingScore}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Inline summaries for analysed images */}
      {images
        .filter((i) => i.analysis)
        .map((img) => {
          const a = img.analysis!;
          return (
            <button
              key={`sum-${img.id}`}
              onClick={() => setOpen(img)}
              className="flex w-full items-center gap-2 rounded-2xl bg-white/[0.03] p-2.5 text-left"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                style={{
                  background: `${scoreColor(a.groupingScore)}22`,
                  color: scoreColor(a.groupingScore),
                }}
              >
                {a.groupingScore}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                  <Crosshair className="h-3 w-3 text-cyan-300" />
                  {BIAS_LABEL[a.biasDirection]} ·{" "}
                  {spreadDescription(a.spreadX, a.spreadY)}
                </p>
                <p className="truncate text-[11px] text-muted">{a.comment}</p>
              </div>
            </button>
          );
        })}

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[96] flex items-end justify-center sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setOpen(null)}
            />
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="relative z-10 max-h-[88dvh] w-full max-w-md space-y-3 overflow-y-auto rounded-t-[2rem] p-4 sm:rounded-[2rem]"
            >
              <div className="flex justify-end">
                <button
                  onClick={() => setOpen(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="overflow-hidden rounded-2xl bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={open.dataUrl}
                  alt={open.name}
                  className="max-h-[40dvh] w-full object-contain"
                />
              </div>
              {open.analysis ? (
                <AnalysisCard analysis={open.analysis} />
              ) : (
                <p className="flex items-center justify-center gap-2 rounded-2xl bg-white/[0.03] p-4 text-sm text-muted">
                  <Sparkles className="h-4 w-4 text-cyan-300" />
                  この画像は未解析です
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
