"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { LineChart, TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { RangeKey } from "@/types";
import { useStore } from "@/lib/store";
import { filterByRange } from "@/lib/stats";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { GlassCard } from "@/components/ui/GlassCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { TrendChart, type TrendPoint } from "@/components/charts/TrendChart";
import { ImageAnalyticsSection } from "@/components/charts/ImageAnalyticsSection";
import { fmt } from "@/lib/utils";
import { cn } from "@/lib/utils";

type MetricKey =
  | "bull"
  | "t20"
  | "t19"
  | "t18"
  | "rating"
  | "average"
  | "mpr";

const METRICS: {
  key: MetricKey;
  label: string;
  color: string;
  unit: string;
  digits: number;
}[] = [
  { key: "bull", label: "Bull率", color: "#f5c451", unit: "%", digits: 1 },
  { key: "t20", label: "T20率", color: "#22d3ee", unit: "%", digits: 1 },
  { key: "t19", label: "T19率", color: "#38bdf8", unit: "%", digits: 1 },
  { key: "t18", label: "T18率", color: "#818cf8", unit: "%", digits: 1 },
  { key: "rating", label: "Rating", color: "#34d399", unit: "", digits: 2 },
  { key: "average", label: "01 Average", color: "#a78bfa", unit: "", digits: 1 },
  { key: "mpr", label: "Cricket MPR", color: "#f472b6", unit: "", digits: 2 },
];

const RANGES: { key: RangeKey; label: string }[] = [
  { key: "7", label: "7日" },
  { key: "30", label: "30日" },
  { key: "90", label: "90日" },
  { key: "all", label: "全期間" },
];

export default function AnalyticsPage() {
  const { hydrated, stats, records } = useStore();
  const [metric, setMetric] = useState<MetricKey>("bull");
  const [range, setRange] = useState<RangeKey>("30");

  const active = METRICS.find((m) => m.key === metric)!;

  const data: TrendPoint[] = useMemo(() => {
    const daily = filterByRange(stats.daily, range);
    return daily.map((d) => {
      let value: number | null = null;
      switch (metric) {
        case "bull":
          value = d.bullRate;
          break;
        case "t20":
          value = d.tripleRates["T20"] ?? null;
          break;
        case "t19":
          value = d.tripleRates["T19"] ?? null;
          break;
        case "t18":
          value = d.tripleRates["T18"] ?? null;
          break;
        case "rating":
          value = d.rating;
          break;
        case "average":
          value = d.average;
          break;
        case "mpr":
          value = d.mpr;
          break;
      }
      return { date: d.date, value };
    });
  }, [stats.daily, range, metric]);

  const values = data.filter((d) => d.value !== null).map((d) => d.value as number);
  const first = values[0] ?? null;
  const last = values[values.length - 1] ?? null;
  const delta = first !== null && last !== null ? last - first : null;
  const best = values.length ? Math.max(...values) : null;
  const avg = values.length
    ? values.reduce((a, b) => a + b, 0) / values.length
    : null;

  if (!hydrated) {
    return <div className="skeleton h-[60vh] w-full rounded-3xl" />;
  }

  if (stats.daily.length === 0) {
    return (
      <div className="space-y-5">
        <SectionTitle kicker="Trends" title="アナリティクス" />
        <EmptyState
          icon={LineChart}
          title="データがまだありません"
          description="練習を記録すると、成長の推移をグラフで確認できます。"
          action={
            <Link href="/practice">
              <Button className="mt-1">記録する</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const TrendIcon =
    delta === null || delta === 0
      ? Minus
      : delta > 0
        ? TrendingUp
        : TrendingDown;
  const trendColor =
    delta === null || delta === 0
      ? "text-muted"
      : delta > 0
        ? "text-emerald-300"
        : "text-rose-300";

  return (
    <div className="space-y-5">
      <SectionTitle kicker="Trends" title="アナリティクス" />

      {/* Metric chips */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {METRICS.map((m) => (
          <button
            key={m.key}
            onClick={() => setMetric(m.key)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all",
              metric === m.key
                ? "text-black"
                : "bg-white/5 text-muted ring-1 ring-white/10",
            )}
            style={
              metric === m.key
                ? { background: m.color, boxShadow: `0 6px 20px -8px ${m.color}` }
                : undefined
            }
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <GlassCard strong className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted">
              {active.label}
            </p>
            <p
              className="tnum text-3xl font-bold"
              style={{ color: active.color }}
            >
              {fmt(last, active.digits)}
              <span className="text-base">{active.unit}</span>
            </p>
          </div>
          {delta !== null && (
            <div className={cn("flex items-center gap-1 text-sm font-semibold", trendColor)}>
              <TrendIcon className="h-4 w-4" />
              {delta > 0 ? "+" : ""}
              {fmt(delta, active.digits)}
              {active.unit}
            </div>
          )}
        </div>

        <motion.div
          key={`${metric}-${range}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <TrendChart
            data={data}
            color={active.color}
            unit={active.unit}
            digits={active.digits}
          />
        </motion.div>

        {/* Range selector */}
        <div className="mt-4 grid grid-cols-4 gap-1.5 rounded-2xl bg-white/[0.03] p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={cn(
                "rounded-xl py-2 text-xs font-semibold transition-all",
                range === r.key
                  ? "bg-white/10 text-foreground ring-1 ring-white/15"
                  : "text-muted",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        <GlassCard className="p-3 text-center">
          <p className="text-[10px] uppercase tracking-wider text-muted">平均</p>
          <p className="tnum mt-1 text-lg font-bold text-foreground">
            {fmt(avg, active.digits)}
            <span className="text-xs">{active.unit}</span>
          </p>
        </GlassCard>
        <GlassCard className="p-3 text-center">
          <p className="text-[10px] uppercase tracking-wider text-muted">ベスト</p>
          <p
            className="tnum mt-1 text-lg font-bold"
            style={{ color: active.color }}
          >
            {fmt(best, active.digits)}
            <span className="text-xs">{active.unit}</span>
          </p>
        </GlassCard>
        <GlassCard className="p-3 text-center">
          <p className="text-[10px] uppercase tracking-wider text-muted">記録数</p>
          <p className="tnum mt-1 text-lg font-bold text-foreground">
            {values.length}
          </p>
        </GlassCard>
      </div>

      <ImageAnalyticsSection records={records} range={range} />
    </div>
  );
}
