"use client";

import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import type { AchievementState } from "@/types";
import { RARITY_STYLES } from "@/lib/achievements";
import { cn } from "@/lib/utils";

export function AchievementBadge({
  achievement,
  delay = 0,
}: {
  achievement: AchievementState;
  delay?: number;
}) {
  const rarity = RARITY_STYLES[achievement.rarity];
  const Icon =
    (Icons[achievement.icon as keyof typeof Icons] as Icons.LucideIcon) ??
    Icons.Award;
  const unlocked = achievement.unlocked;
  const pct = Math.round(achievement.progressValue * 100);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "glass relative flex flex-col items-center gap-2 rounded-2xl p-4 text-center ring-1",
        unlocked ? rarity.ring : "ring-white/5",
      )}
      style={unlocked ? { boxShadow: `0 0 32px -14px ${rarity.glow}` } : undefined}
    >
      <div
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-full",
          unlocked ? "bg-white/10" : "bg-white/[0.03]",
        )}
        style={
          unlocked ? { boxShadow: `inset 0 0 0 1.5px ${rarity.glow}` } : undefined
        }
      >
        <Icon
          className={cn(
            "h-6 w-6",
            unlocked ? "text-white" : "text-white/25",
          )}
        />
      </div>
      <div>
        <p
          className={cn(
            "text-xs font-semibold leading-tight",
            unlocked ? "text-foreground" : "text-muted",
          )}
        >
          {achievement.title}
        </p>
        <p className="mt-0.5 text-[10px] text-muted">{rarity.label}</p>
      </div>

      {!unlocked && achievement.progressValue > 0 && (
        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      {unlocked && (
        <span className="absolute right-2 top-2 text-amber-300">
          <Icons.Check className="h-3.5 w-3.5" />
        </span>
      )}
    </motion.div>
  );
}
