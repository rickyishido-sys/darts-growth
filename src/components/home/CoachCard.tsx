"use client";

import { motion } from "framer-motion";
import { Sparkles, Lightbulb, PartyPopper, ThumbsUp } from "lucide-react";
import type { CoachComment, CoachTone } from "@/types";
import { GlassCard } from "@/components/ui/GlassCard";

const toneMeta: Record<
  CoachTone,
  { icon: typeof Sparkles; color: string; ring: string }
> = {
  positive: { icon: ThumbsUp, color: "text-emerald-300", ring: "ring-emerald-400/30" },
  tip: { icon: Lightbulb, color: "text-cyan-300", ring: "ring-cyan-400/30" },
  celebrate: { icon: PartyPopper, color: "text-amber-300", ring: "ring-amber-300/40" },
  neutral: { icon: Sparkles, color: "text-violet-300", ring: "ring-violet-400/30" },
};

export function CoachCard({ comments }: { comments: CoachComment[] }) {
  const top = comments.slice(0, 3);
  return (
    <GlassCard strong className="overflow-hidden p-5">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/30 to-violet-400/30 ring-1 ring-white/10">
          <Sparkles className="h-4 w-4 text-cyan-200" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">AI Coach</p>
          <p className="text-[10px] uppercase tracking-widest text-muted">
            Personalized insight
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {top.map((c, i) => {
          const meta = toneMeta[c.tone];
          const Icon = meta.icon;
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.1 }}
              className={`flex items-start gap-3 rounded-2xl bg-white/[0.03] p-3 ring-1 ${meta.ring}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${meta.color}`} />
              <p className="text-sm leading-relaxed text-foreground/90">
                {c.text}
              </p>
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}
