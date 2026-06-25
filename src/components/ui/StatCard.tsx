"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Accent = "blue" | "green" | "gold" | "red" | "purple";

const accentText: Record<Accent, string> = {
  blue: "text-cyan-300",
  green: "text-emerald-300",
  gold: "text-amber-300",
  red: "text-rose-300",
  purple: "text-violet-300",
};

const accentGlow: Record<Accent, string> = {
  blue: "shadow-[0_0_40px_-12px_rgba(34,211,238,0.6)]",
  green: "shadow-[0_0_40px_-12px_rgba(52,211,153,0.6)]",
  gold: "shadow-[0_0_40px_-12px_rgba(245,196,81,0.6)]",
  red: "shadow-[0_0_40px_-12px_rgba(248,113,113,0.6)]",
  purple: "shadow-[0_0_40px_-12px_rgba(167,139,250,0.6)]",
};

interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  icon?: LucideIcon;
  accent?: Accent;
  sub?: string;
  delay?: number;
}

export function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  accent = "blue",
  sub,
  delay = 0,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "glass rounded-3xl p-4 relative overflow-hidden",
        accentGlow[accent],
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-muted">
          {label}
        </span>
        {Icon && <Icon className={cn("h-4 w-4", accentText[accent])} />}
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className={cn("tnum text-3xl font-bold leading-none", accentText[accent])}>
          {value}
        </span>
        {unit && <span className="text-sm text-muted">{unit}</span>}
      </div>
      {sub && <p className="mt-1 text-[11px] text-muted">{sub}</p>}
    </motion.div>
  );
}
