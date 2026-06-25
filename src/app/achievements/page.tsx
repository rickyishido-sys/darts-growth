"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Trophy, Sparkles, Flame, Crosshair, Activity } from "lucide-react";
import type { AchievementCategory } from "@/types";
import { useStore } from "@/lib/store";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { GlassCard } from "@/components/ui/GlassCard";
import { AchievementBadge } from "@/components/ui/AchievementBadge";
import { SettingsPanel } from "@/components/settings/SettingsPanel";

const GROUPS: {
  key: AchievementCategory;
  title: string;
  icon: typeof Sparkles;
}[] = [
  { key: "first", title: "初回系", icon: Sparkles },
  { key: "streak", title: "継続系", icon: Flame },
  { key: "accuracy", title: "精度系", icon: Crosshair },
  { key: "volume", title: "練習量系", icon: Activity },
];

export default function AchievementsPage() {
  const { hydrated, achievements } = useStore();

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const total = achievements.length;
  const pct = total ? Math.round((unlockedCount / total) * 100) : 0;

  const grouped = useMemo(() => {
    const map: Record<string, typeof achievements> = {};
    for (const g of GROUPS) map[g.key] = [];
    for (const a of achievements) map[a.category]?.push(a);
    return map;
  }, [achievements]);

  if (!hydrated) {
    return <div className="skeleton h-[60vh] w-full rounded-3xl" />;
  }

  return (
    <div className="space-y-6">
      <SectionTitle kicker="Awards" title="実績" />

      {/* Progress hero */}
      <GlassCard strong className="relative overflow-hidden p-5">
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300/30 to-amber-500/10 ring-1 ring-amber-300/30">
            <Trophy className="h-8 w-8 text-amber-300 glow-gold" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted">獲得した実績</p>
            <p className="tnum text-3xl font-bold text-foreground">
              {unlockedCount}
              <span className="text-lg text-muted"> / {total}</span>
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500"
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Grouped badges */}
      {GROUPS.map((g) => {
        const list = grouped[g.key] ?? [];
        if (list.length === 0) return null;
        const Icon = g.icon;
        return (
          <section key={g.key}>
            <div className="mb-3 flex items-center gap-2">
              <Icon className="h-4 w-4 text-cyan-300" />
              <h2 className="text-sm font-bold">{g.title}</h2>
              <span className="text-xs text-muted">
                {list.filter((a) => a.unlocked).length}/{list.length}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {list.map((a, i) => (
                <AchievementBadge key={a.id} achievement={a} delay={i * 0.04} />
              ))}
            </div>
          </section>
        );
      })}

      <SettingsPanel />
    </div>
  );
}
