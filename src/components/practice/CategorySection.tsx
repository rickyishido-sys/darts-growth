"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Undo2 } from "lucide-react";
import type { CategoryDef } from "@/types";
import { GlassCard } from "@/components/ui/GlassCard";
import { fmt, cn } from "@/lib/utils";
import {
  emptyItemValue,
  itemTotals,
  pushSet,
  undoSet,
  type SetItemValue,
} from "@/lib/setInput";

// Re-exported for callers that still reference the working value type.
export type ItemValue = SetItemValue;

const accentText: Record<CategoryDef["accent"], string> = {
  blue: "text-cyan-300",
  green: "text-emerald-300",
  gold: "text-amber-300",
  red: "text-rose-300",
  purple: "text-violet-300",
};

// Big tap buttons styled by how many of the 3 darts landed.
const SET_BUTTONS: { n: number; grad: string; ring: string; text: string }[] = [
  { n: 0, grad: "from-white/10 to-white/5", ring: "ring-white/15", text: "text-foreground/70" },
  { n: 1, grad: "from-sky-500/25 to-sky-600/10", ring: "ring-sky-400/40", text: "text-sky-100" },
  { n: 2, grad: "from-cyan-400/30 to-cyan-500/10", ring: "ring-cyan-300/50", text: "text-cyan-50" },
  { n: 3, grad: "from-amber-300/30 to-amber-500/15", ring: "ring-amber-300/60", text: "text-amber-50" },
];

interface CategorySectionProps {
  category: CategoryDef;
  values: Record<string, ItemValue>;
  onChange: (itemId: string, value: ItemValue) => void;
  delay?: number;
}

export function CategorySection({
  category,
  values,
  onChange,
  delay = 0,
}: CategorySectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <GlassCard className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className={cn("text-sm font-bold", accentText[category.accent])}>
            {category.name}
          </h3>
          <span className="text-[10px] uppercase tracking-widest text-muted">
            3本 / セット
          </span>
        </div>

        <div className="space-y-4">
          {category.items.map((item) => (
            <ItemSetInput
              key={item.id}
              label={item.label}
              accent={category.accent}
              value={values[item.id] ?? emptyItemValue()}
              onChange={(v) => onChange(item.id, v)}
            />
          ))}
        </div>
      </GlassCard>
    </motion.div>
  );
}

function ItemSetInput({
  label,
  accent,
  value,
  onChange,
}: {
  label: string;
  accent: CategoryDef["accent"];
  value: SetItemValue;
  onChange: (v: SetItemValue) => void;
}) {
  const t = itemTotals(value);
  const [ping, setPing] = useState<{ id: number; n: number } | null>(null);
  const pingSeq = useRef(0);

  const handlePush = (n: number) => {
    onChange(pushSet(value, n));
    const id = (pingSeq.current += 1);
    setPing({ id, n });
    window.setTimeout(() => {
      setPing((cur) => (cur && cur.id === id ? null : cur));
    }, 650);
  };

  return (
    <div className="relative rounded-2xl bg-white/[0.02] p-3 ring-1 ring-white/5">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">{label}</span>
        <span
          className={cn(
            "tnum text-lg font-bold",
            t.rate === null ? "text-muted" : accentText[accent],
          )}
        >
          {t.rate === null ? "—" : `${fmt(t.rate, 1)}%`}
        </span>
      </div>

      {/* Live stats */}
      <div className="mb-3 grid grid-cols-4 gap-1.5">
        <Stat label="セット" value={`${t.sets}`} />
        <Stat label="総投数" value={`${t.attempts}`} />
        <Stat label="ヒット" value={`${t.hits}`} />
        <Stat
          label="成功率"
          value={t.rate === null ? "—" : `${fmt(t.rate, 1)}`}
          accent={accentText[accent]}
        />
      </div>

      <p className="mb-2 text-center text-[11px] text-muted">
        このセットで何本入った？
      </p>

      <div className="grid grid-cols-4 gap-2">
        {SET_BUTTONS.map((b) => (
          <motion.button
            key={b.n}
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => handlePush(b.n)}
            className={cn(
              "flex h-16 flex-col items-center justify-center rounded-2xl bg-gradient-to-br ring-1 transition-all active:brightness-110",
              b.grad,
              b.ring,
              b.text,
            )}
          >
            <span className="tnum text-2xl font-bold leading-none">{b.n}</span>
            <span className="mt-0.5 text-[10px] opacity-70">本</span>
          </motion.button>
        ))}
      </div>

      <div className="mt-2 flex justify-end">
        <button
          type="button"
          onClick={() => onChange(undoSet(value))}
          disabled={value.setLog.length === 0}
          className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-1.5 text-xs font-medium text-muted ring-1 ring-white/10 transition-all active:scale-95 disabled:opacity-30"
        >
          <Undo2 className="h-3.5 w-3.5" />
          直前を取り消す
        </button>
      </div>

      {/* Tap feedback */}
      <AnimatePresence>
        {ping && (
          <motion.div
            key={ping.id}
            initial={{ opacity: 0, y: 0, scale: 0.8 }}
            animate={{ opacity: 1, y: -26, scale: 1 }}
            exit={{ opacity: 0, y: -44 }}
            transition={{ duration: 0.6 }}
            className="pointer-events-none absolute right-4 top-10 rounded-full bg-black/70 px-3 py-1 text-sm font-bold text-cyan-200 ring-1 ring-cyan-400/40"
          >
            +{ping.n}本 / +3投
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stat({
  label,
  value,
  accent = "text-foreground",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-xl bg-white/[0.03] px-1.5 py-2 text-center">
      <p className="text-[9px] uppercase tracking-wider text-muted">{label}</p>
      <p className={cn("tnum text-sm font-bold", accent)}>{value}</p>
    </div>
  );
}
