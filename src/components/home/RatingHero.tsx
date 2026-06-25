"use client";

import { motion } from "framer-motion";
import { useCountUp } from "@/components/ui/useCountUp";
import { clamp } from "@/lib/utils";

interface RatingHeroProps {
  rating: number | null;
  /** Used for the gauge fill scale; DARTSLIVE ratings cap ~18. */
  max?: number;
  subtitle?: string;
}

export function RatingHero({ rating, max = 18, subtitle }: RatingHeroProps) {
  const text = useCountUp(rating, 1200, 2);
  const pct = rating === null ? 0 : clamp(rating / max, 0, 1);

  const size = 240;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  return (
    <div className="relative mx-auto flex items-center justify-center">
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(34,211,238,0.28), transparent 60%)",
        }}
      />

      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ratingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="55%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#f5c451" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ratingGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - circ * pct }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-muted">
          Rating
        </span>
        <span className="tnum mt-1 bg-gradient-to-br from-white via-cyan-100 to-cyan-300 bg-clip-text text-6xl font-bold text-transparent">
          {text}
        </span>
        {subtitle && (
          <span className="mt-2 text-xs text-muted">{subtitle}</span>
        )}
      </div>
    </div>
  );
}
