"use client";

import { useMemo, useState } from "react";
import { ScanSearch, Info, ImageOff } from "lucide-react";
import type { PracticeRecord, RangeKey, HitImageAnalysis } from "@/types";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { TrendChart, type TrendPoint } from "@/components/charts/TrendChart";
import { ANALYSIS_DISCLAIMER, BIAS_LABEL } from "@/lib/imageAnalysis";
import { cn, dayDiff, prettyDate, toISODate } from "@/lib/utils";

type ImgMetric = "grouping" | "spreadX" | "spreadY" | "avgX" | "avgY";

const IMG_METRICS: {
  key: ImgMetric;
  label: string;
  color: string;
  unit: string;
  digits: number;
}[] = [
  { key: "grouping", label: "グルーピング", color: "#34d399", unit: "", digits: 0 },
  { key: "spreadX", label: "横ブレ", color: "#22d3ee", unit: "", digits: 0 },
  { key: "spreadY", label: "縦ブレ", color: "#a78bfa", unit: "", digits: 0 },
  { key: "avgX", label: "平均位置(横)", color: "#f5c451", unit: "", digits: 1 },
  { key: "avgY", label: "平均位置(縦)", color: "#f472b6", unit: "", digits: 1 },
];

function scoreColor(score: number): string {
  if (score >= 70) return "#34d399";
  if (score >= 45) return "#22d3ee";
  if (score >= 30) return "#f5c451";
  return "#f87171";
}

interface DayAnalysis {
  date: string;
  grouping: number;
  spreadX: number;
  spreadY: number;
  avgX: number;
  avgY: number;
}

export function ImageAnalyticsSection({
  records,
  range,
}: {
  records: PracticeRecord[];
  range: RangeKey;
}) {
  const [metric, setMetric] = useState<ImgMetric>("grouping");

  // Per-day averages across analysed images.
  const daily: DayAnalysis[] = useMemo(() => {
    const asc = [...records].sort((a, b) => (a.date < b.date ? -1 : 1));
    const out: DayAnalysis[] = [];
    for (const r of asc) {
      const analyses = (r.images ?? [])
        .map((i) => i.analysis)
        .filter((a): a is HitImageAnalysis => !!a);
      if (analyses.length === 0) continue;
      const n = analyses.length;
      out.push({
        date: r.date,
        grouping: analyses.reduce((s, a) => s + a.groupingScore, 0) / n,
        spreadX: analyses.reduce((s, a) => s + a.spreadX, 0) / n,
        spreadY: analyses.reduce((s, a) => s + a.spreadY, 0) / n,
        avgX: analyses.reduce((s, a) => s + a.averageX, 0) / n,
        avgY: analyses.reduce((s, a) => s + a.averageY, 0) / n,
      });
    }
    return out;
  }, [records]);

  const flatHistory = useMemo(() => {
    const items: { date: string; analysis: HitImageAnalysis; dataUrl: string }[] =
      [];
    for (const r of records) {
      for (const img of r.images ?? []) {
        if (img.analysis)
          items.push({ date: r.date, analysis: img.analysis, dataUrl: img.dataUrl });
      }
    }
    return items.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 12);
  }, [records]);

  if (daily.length === 0) {
    return (
      <section>
        <SectionTitle kicker="Beta" title="着弾解析の推移" />
        <GlassCard className="flex flex-col items-center gap-2 p-6 text-center">
          <ImageOff className="h-7 w-7 text-muted" />
          <p className="text-sm font-semibold text-foreground">
            解析データがまだありません
          </p>
          <p className="max-w-xs text-[11px] text-muted">
            練習記録にDARTSLIVE3の着弾画像を追加して解析すると、ここに推移が表示されます。
          </p>
        </GlassCard>
      </section>
    );
  }

  const inRange = (date: string) =>
    range === "all" ? true : dayDiff(toISODate(), date) < Number(range);

  const active = IMG_METRICS.find((m) => m.key === metric)!;

  const data: TrendPoint[] = daily.filter((d) => inRange(d.date)).map((d) => {
    let value: number;
    switch (metric) {
      case "grouping":
        value = d.grouping;
        break;
      case "spreadX":
        value = d.spreadX * 100;
        break;
      case "spreadY":
        value = d.spreadY * 100;
        break;
      case "avgX":
        value = d.avgX * 10;
        break;
      case "avgY":
        value = d.avgY * 10;
        break;
    }
    return { date: d.date, value };
  });

  return (
    <section className="space-y-3">
      <SectionTitle kicker="Beta" title="着弾解析の推移" />

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {IMG_METRICS.map((m) => (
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

      <GlassCard strong className="p-4">
        <TrendChart
          data={data}
          color={active.color}
          unit={active.unit}
          digits={active.digits}
        />
        <div className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300/70" />
          <p>{ANALYSIS_DISCLAIMER}</p>
        </div>
      </GlassCard>

      {/* Analysis history list */}
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted">
          <ScanSearch className="h-3.5 w-3.5 text-cyan-300" />
          画像解析履歴
        </p>
        <div className="space-y-2">
          {flatHistory.map((item, i) => (
            <GlassCard key={i} className="flex items-center gap-3 p-2.5">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-black ring-1 ring-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.dataUrl}
                  alt="analysis"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-foreground">
                  {prettyDate(item.date)} ·{" "}
                  {BIAS_LABEL[item.analysis.biasDirection]}
                </p>
                <p className="text-[11px] text-muted">
                  検出 {item.analysis.hitCount}点 · 信頼度{" "}
                  {Math.round(item.analysis.confidence * 100)}%
                </p>
              </div>
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold"
                style={{
                  background: `${scoreColor(item.analysis.groupingScore)}22`,
                  color: scoreColor(item.analysis.groupingScore),
                }}
              >
                {item.analysis.groupingScore}
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
