"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Target,
  Crosshair,
  CalendarDays,
  Flame,
  CalendarCheck,
  Activity,
  Plus,
  Trophy,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { RatingHero } from "@/components/home/RatingHero";
import { CoachCard } from "@/components/home/CoachCard";
import { StatCard } from "@/components/ui/StatCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { AchievementBadge } from "@/components/ui/AchievementBadge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { fmt, prettyDate, toISODate } from "@/lib/utils";

export default function HomePage() {
  const { hydrated, stats, coach, achievements, settings, records } = useStore();

  const recentlyUnlocked = achievements
    .filter((a) => a.unlocked)
    .sort((a, b) => (b.unlockedAt ?? 0) - (a.unlockedAt ?? 0))
    .slice(0, 4);

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <div className="skeleton mx-auto h-60 w-60 rounded-full" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Greeting */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-muted">
            {prettyDate(toISODate())}
          </p>
          <h1 className="text-2xl font-bold">
            こんにちは、
            <span className="text-cyan-300">{settings.displayName}</span>
          </h1>
        </div>
        <Link
          href="/achievements"
          className="glass flex h-11 w-11 items-center justify-center rounded-2xl"
        >
          <Trophy className="h-5 w-5 text-amber-300" />
        </Link>
      </motion.header>

      {/* Rating hero */}
      <motion.section
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <RatingHero
          rating={stats.currentRating}
          subtitle={
            stats.currentRating === null
              ? "Gameを記録するとRatingが表示されます"
              : `${stats.practiceDays} days · ${stats.totalThrows.toLocaleString()} throws`
          }
        />
      </motion.section>

      {/* Quick stats */}
      <section className="grid grid-cols-2 gap-3">
        <StatCard
          label="Bull率"
          value={fmt(stats.bullRate, 1)}
          unit="%"
          icon={Crosshair}
          accent="gold"
          delay={0.05}
        />
        <StatCard
          label="T20率"
          value={fmt(stats.t20Rate, 1)}
          unit="%"
          icon={Target}
          accent="blue"
          delay={0.1}
        />
        <StatCard
          label="練習日数"
          value={`${stats.practiceDays}`}
          unit="days"
          icon={CalendarDays}
          accent="green"
          delay={0.15}
        />
        <StatCard
          label="連続練習"
          value={`${stats.currentStreak}`}
          unit="日"
          icon={Flame}
          accent="red"
          delay={0.2}
          sub={`最長 ${stats.longestStreak}日`}
        />
        <StatCard
          label="今週の練習"
          value={`${stats.weeklyCount}`}
          unit="回"
          icon={CalendarCheck}
          accent="purple"
          delay={0.25}
        />
        <StatCard
          label="総投数"
          value={stats.totalThrows.toLocaleString()}
          icon={Activity}
          accent="blue"
          delay={0.3}
        />
      </section>

      {/* AI coach */}
      <section>
        <SectionTitle kicker="Insight" title="最新AIコメント" />
        <CoachCard comments={coach} />
      </section>

      {/* Recent achievements */}
      <section>
        <SectionTitle
          kicker="Awards"
          title="最新実績"
          action={
            <Link href="/achievements" className="text-xs text-cyan-300">
              すべて見る
            </Link>
          }
        />
        {recentlyUnlocked.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {recentlyUnlocked.map((a, i) => (
              <AchievementBadge key={a.id} achievement={a} delay={i * 0.06} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Trophy}
            title="まだ実績がありません"
            description="練習を記録してバッジを解除しましょう。"
          />
        )}
      </section>

      {/* CTA */}
      <Link href="/practice" className="block">
        <Button size="lg" className="w-full">
          <Plus className="h-5 w-5" />
          今日の練習を記録
        </Button>
      </Link>

      {records.length === 0 && (
        <p className="pb-2 text-center text-xs text-muted">
          記録はこの端末に保存されます（ログイン不要）
        </p>
      )}
    </div>
  );
}
