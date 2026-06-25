"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import * as Icons from "lucide-react";
import { useStore } from "@/lib/store";
import { ACHIEVEMENTS, RARITY_STYLES } from "@/lib/achievements";
import { Button } from "@/components/ui/Button";

const COLORS = ["#22d3ee", "#34d399", "#f5c451", "#f87171", "#a78bfa", "#ffffff"];

interface Piece {
  id: number;
  x: number;
  delay: number;
  duration: number;
  rotate: number;
  color: string;
  size: number;
}

function Confetti({ count = 80 }: { count?: number }) {
  const [pieces, setPieces] = useState<Piece[]>([]);

  // Randomised values are generated after mount to keep render pure.
  useEffect(() => {
    setPieces(
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.4,
        duration: 1.6 + Math.random() * 1.6,
        rotate: Math.random() * 360,
        color: COLORS[i % COLORS.length],
        size: 6 + Math.random() * 8,
      })),
    );
  }, [count]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-[-10%] rounded-sm"
          style={{
            left: `${p.x}%`,
            width: p.size,
            height: p.size * 0.5,
            background: p.color,
          }}
          initial={{ y: "-10%", opacity: 0, rotate: 0 }}
          animate={{ y: "110vh", opacity: [0, 1, 1, 0.8], rotate: p.rotate + 360 }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}

export function CelebrationOverlay() {
  const { celebration, clearCelebration } = useStore();
  const open = celebration.length > 0;
  const achievement = open
    ? ACHIEVEMENTS.find((a) => a.id === celebration[0])
    : undefined;

  const isSpecial = achievement?.special;
  const rarity = achievement ? RARITY_STYLES[achievement.rarity] : null;
  const Icon = achievement
    ? ((Icons[achievement.icon as keyof typeof Icons] as Icons.LucideIcon) ??
      Icons.Award)
    : Icons.Award;

  return (
    <AnimatePresence>
      {open && achievement && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={clearCelebration}
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
          <Confetti count={isSpecial ? 140 : 80} />

          <motion.div
            className="glass-strong relative z-10 w-full max-w-sm rounded-[2rem] p-8 text-center"
            initial={{ scale: 0.7, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            {isSpecial && (
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.35em] text-amber-300 glow-gold">
                Legendary
              </p>
            )}
            <motion.div
              className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full"
              style={{
                boxShadow: `0 0 60px -6px ${rarity?.glow}`,
                background:
                  "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.18), rgba(255,255,255,0.02))",
              }}
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 2.4 }}
            >
              <span
                className="absolute inset-0 rounded-full ring-2"
                style={{ boxShadow: `inset 0 0 0 2px ${rarity?.glow}` }}
              />
              <Icon className="h-12 w-12 text-white" />
            </motion.div>

            <h2 className="mt-6 text-2xl font-bold text-white">
              {isSpecial ? "🎉 " : ""}
              {achievement.title}
            </h2>
            <p className="mt-2 text-sm text-muted">{achievement.description}</p>
            <p className="mt-1 text-xs uppercase tracking-widest text-amber-300/80">
              Achievement Unlocked
            </p>

            {celebration.length > 1 && (
              <p className="mt-3 text-xs text-muted">
                +{celebration.length - 1} more unlocked
              </p>
            )}

            <Button
              variant={isSpecial ? "gold" : "primary"}
              size="lg"
              className="mt-6 w-full"
              onClick={clearCelebration}
            >
              Nice Darts!
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
