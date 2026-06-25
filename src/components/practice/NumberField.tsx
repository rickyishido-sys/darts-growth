"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface NumberFieldProps {
  label?: string;
  value: number | null;
  onChange: (v: number | null) => void;
  step?: number;
  min?: number;
  max?: number;
  placeholder?: string;
  allowDecimal?: boolean;
  compact?: boolean;
}

export function NumberField({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max,
  placeholder = "0",
  allowDecimal = false,
  compact = false,
}: NumberFieldProps) {
  const set = (v: number | null) => {
    if (v === null) return onChange(null);
    let next = v;
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);
    onChange(next);
  };

  const bump = (dir: number) => set((value ?? 0) + dir * step);

  return (
    <div className="w-full">
      {label && (
        <label className="mb-1 block text-xs font-medium text-muted">
          {label}
        </label>
      )}
      <div
        className={cn(
          "flex items-center gap-1 rounded-2xl bg-white/[0.04] p-1 ring-1 ring-white/10",
          compact && "gap-0.5",
        )}
      >
        <button
          type="button"
          onClick={() => bump(-1)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 text-muted active:scale-90"
          aria-label="decrease"
        >
          <Minus className="h-4 w-4" />
        </button>
        <input
          inputMode={allowDecimal ? "decimal" : "numeric"}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => {
            const raw = e.target.value.trim();
            if (raw === "") return set(null);
            const parsed = allowDecimal ? parseFloat(raw) : parseInt(raw, 10);
            if (Number.isNaN(parsed)) return;
            set(parsed);
          }}
          className="tnum h-9 w-full min-w-0 bg-transparent text-center text-lg font-semibold text-foreground outline-none placeholder:text-white/20"
        />
        <button
          type="button"
          onClick={() => bump(1)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 text-foreground active:scale-90"
          aria-label="increase"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
