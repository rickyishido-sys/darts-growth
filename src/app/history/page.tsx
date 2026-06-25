"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Pencil,
  Trash2,
  NotebookText,
  History as HistoryIcon,
  Plus,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { GlassCard } from "@/components/ui/GlassCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { RecordImageStrip } from "@/components/practice/RecordImageStrip";
import { toDailyStat, recordTotalThrows } from "@/lib/stats";
import { fmt, prettyDate } from "@/lib/utils";

function Metric({
  label,
  value,
  accent = "text-foreground",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-xl bg-white/[0.03] px-2.5 py-2 text-center">
      <p className="text-[9px] uppercase tracking-wider text-muted">{label}</p>
      <p className={`tnum text-sm font-bold ${accent}`}>{value}</p>
    </div>
  );
}

export default function HistoryPage() {
  const { hydrated, records, deleteRecord } = useStore();
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  if (!hydrated) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-32 rounded-3xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="Log"
        title="練習履歴"
        action={
          <span className="text-xs text-muted">{records.length} records</span>
        }
      />

      {records.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="まだ記録がありません"
          description="練習を記録すると、ここに日付ごとの成績が並びます。"
          action={
            <Link href="/practice">
              <Button className="mt-1">
                <Plus className="h-4 w-4" />
                記録する
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {records.map((r, i) => {
            const s = toDailyStat(r);
            const t20 = s.tripleRates["T20"] ?? null;
            const throws = recordTotalThrows(r);
            const badges = [
              r.achievements.hatTrick && "Hat Trick",
              r.achievements.lowTon && "Low Ton",
              r.achievements.ton80 && "TON80",
              r.achievements.whiteHorse && "White Horse",
            ].filter(Boolean) as string[];

            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.3) }}
              >
                <GlassCard className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-base font-bold text-foreground">
                        {prettyDate(r.date)}
                      </p>
                      <p className="text-[11px] text-muted">
                        {throws.toLocaleString()} throws
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <Link
                        href={`/practice?date=${r.date}`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-cyan-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => setPendingDelete(r.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-5 gap-1.5">
                    <Metric
                      label="Bull"
                      value={s.bullRate === null ? "—" : `${fmt(s.bullRate, 0)}%`}
                      accent="text-amber-300"
                    />
                    <Metric
                      label="T20"
                      value={t20 === null ? "—" : `${fmt(t20, 0)}%`}
                      accent="text-cyan-300"
                    />
                    <Metric
                      label="Rating"
                      value={fmt(s.rating, 2)}
                      accent="text-emerald-300"
                    />
                    <Metric label="Avg" value={fmt(s.average, 1)} />
                    <Metric label="MPR" value={fmt(s.mpr, 2)} />
                  </div>

                  {badges.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {badges.map((b) => (
                        <span
                          key={b}
                          className="rounded-full bg-amber-300/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200 ring-1 ring-amber-300/30"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  )}

                  {r.note && (
                    <div className="mt-3 flex items-start gap-2 rounded-2xl bg-white/[0.02] p-2.5">
                      <NotebookText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-300" />
                      <p className="text-xs leading-relaxed text-foreground/80">
                        {r.note}
                      </p>
                    </div>
                  )}

                  {r.images && r.images.length > 0 && (
                    <RecordImageStrip images={r.images} />
                  )}
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Delete confirm */}
      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            className="fixed inset-0 z-[95] flex items-center justify-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setPendingDelete(null)}
            />
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className="glass-strong relative z-10 w-full max-w-xs rounded-3xl p-6 text-center"
            >
              <Trash2 className="mx-auto h-8 w-8 text-rose-300" />
              <h3 className="mt-3 text-base font-bold">この記録を削除しますか？</h3>
              <p className="mt-1 text-xs text-muted">この操作は取り消せません。</p>
              <div className="mt-5 flex gap-2">
                <Button
                  variant="ghost"
                  className="flex-1"
                  onClick={() => setPendingDelete(null)}
                >
                  キャンセル
                </Button>
                <Button
                  variant="danger"
                  className="flex-1"
                  onClick={() => {
                    deleteRecord(pendingDelete);
                    setPendingDelete(null);
                  }}
                >
                  削除
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
