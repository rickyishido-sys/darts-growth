"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={cn(
        "flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm font-medium ring-1 transition-all active:scale-[0.97]",
        checked
          ? "bg-gradient-to-br from-amber-300/20 to-amber-500/10 text-amber-200 ring-amber-300/50"
          : "bg-white/[0.03] text-muted ring-white/10",
      )}
    >
      <span>{label}</span>
      <span
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-full border",
          checked
            ? "border-amber-300 bg-amber-300 text-black"
            : "border-white/20",
        )}
      >
        {checked && <Check className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}
