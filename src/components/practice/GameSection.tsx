"use client";

import { motion } from "framer-motion";
import type { GameStats } from "@/types";
import { GlassCard } from "@/components/ui/GlassCard";
import { NumberField } from "./NumberField";

interface GameSectionProps {
  value: GameStats;
  onChange: (patch: Partial<GameStats>) => void;
  delay?: number;
}

const fields: {
  key: keyof GameStats;
  label: string;
  decimal?: boolean;
  step?: number;
}[] = [
  { key: "countUp", label: "Count-Up", step: 10 },
  { key: "zeroOneAverage", label: "01 Average", decimal: true },
  { key: "first9Average", label: "First9 Average", decimal: true },
  { key: "cricketMpr", label: "Cricket MPR", decimal: true },
  { key: "rating", label: "Rating", decimal: true },
];

export function GameSection({ value, onChange, delay = 0 }: GameSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <GlassCard className="p-4">
        <h3 className="mb-3 text-sm font-bold text-emerald-300">Game</h3>
        <div className="grid grid-cols-2 gap-3">
          {fields.map((f) => (
            <NumberField
              key={f.key}
              label={f.label}
              value={(value[f.key] as number | null) ?? null}
              allowDecimal={f.decimal}
              step={f.step ?? (f.decimal ? 0.1 : 1)}
              onChange={(v) => onChange({ [f.key]: v })}
            />
          ))}
        </div>
      </GlassCard>
    </motion.div>
  );
}
