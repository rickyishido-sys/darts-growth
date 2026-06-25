"use client";

import { motion } from "framer-motion";
import type { CategoryDef } from "@/types";
import { NumberField } from "./NumberField";
import { GlassCard } from "@/components/ui/GlassCard";
import { fmt, rate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export interface ItemValue {
  attempts: number | null;
  hits: number | null;
}

const accentText: Record<CategoryDef["accent"], string> = {
  blue: "text-cyan-300",
  green: "text-emerald-300",
  gold: "text-amber-300",
  red: "text-rose-300",
  purple: "text-violet-300",
};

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
            投数 / ヒット
          </span>
        </div>

        <div className="space-y-3">
          {category.items.map((item) => {
            const v = values[item.id] ?? { attempts: null, hits: null };
            const r = rate(v.hits ?? 0, v.attempts ?? 0);
            return (
              <div key={item.id} className="rounded-2xl bg-white/[0.02] p-2.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      "tnum text-sm font-semibold",
                      r === null ? "text-muted" : accentText[category.accent],
                    )}
                  >
                    {r === null ? "—" : `${fmt(r, 1)}%`}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <NumberField
                    value={v.attempts}
                    step={10}
                    placeholder="投数"
                    onChange={(attempts) => onChange(item.id, { ...v, attempts })}
                  />
                  <NumberField
                    value={v.hits}
                    placeholder="ヒット"
                    max={v.attempts ?? undefined}
                    onChange={(hits) => onChange(item.id, { ...v, hits })}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </motion.div>
  );
}
