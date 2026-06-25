"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Save, CalendarDays, Trophy, NotebookPen, ImageIcon } from "lucide-react";
import type {
  AchievementFlags,
  GameStats,
  HitEntry,
  PracticeImage,
  PracticeRecord,
} from "@/types";
import { useStore } from "@/lib/store";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import {
  CategorySection,
  type ItemValue,
} from "@/components/practice/CategorySection";
import { GameSection } from "@/components/practice/GameSection";
import { CategoryManager } from "@/components/practice/CategoryManager";
import { Toggle } from "@/components/practice/Toggle";
import { ImageSection } from "@/components/practice/ImageSection";
import { fromEntry, itemTotals } from "@/lib/setInput";
import { toISODate, uid } from "@/lib/utils";

const EMPTY_GAME: GameStats = {
  countUp: null,
  zeroOneAverage: null,
  first9Average: null,
  cricketMpr: null,
  rating: null,
};
const EMPTY_FLAGS: AchievementFlags = {
  hatTrick: false,
  lowTon: false,
  ton80: false,
  whiteHorse: false,
};

const keyOf = (catId: string, itemId: string) => `${catId}__${itemId}`;

function PracticeInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { settings, getRecordByDate, upsertRecord } = useStore();

  const [date, setDate] = useState<string>(params.get("date") ?? toISODate());
  const [values, setValues] = useState<Record<string, ItemValue>>({});
  const [game, setGame] = useState<GameStats>(EMPTY_GAME);
  const [flags, setFlags] = useState<AchievementFlags>(EMPTY_FLAGS);
  const [note, setNote] = useState("");
  const [images, setImages] = useState<PracticeImage[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Load existing record for the selected date.
  useEffect(() => {
    const existing = getRecordByDate(date);
    if (existing) {
      const map: Record<string, ItemValue> = {};
      for (const e of existing.entries) {
        map[keyOf(e.categoryId, e.itemId)] = fromEntry(
          e.attempts,
          e.hits,
          e.setLog,
        );
      }
      setValues(map);
      setGame({ ...EMPTY_GAME, ...existing.game });
      setFlags({ ...EMPTY_FLAGS, ...existing.achievements });
      setNote(existing.note);
      setImages(existing.images ?? []);
      setEditingId(existing.id);
    } else {
      setValues({});
      setGame(EMPTY_GAME);
      setFlags(EMPTY_FLAGS);
      setNote("");
      setImages([]);
      setEditingId(null);
    }
  }, [date, getRecordByDate]);

  const totalThrows = useMemo(
    () =>
      Object.values(values).reduce(
        (acc, v) => acc + itemTotals(v).attempts,
        0,
      ),
    [values],
  );

  const setItem = (catId: string, itemId: string, value: ItemValue) =>
    setValues((prev) => ({ ...prev, [keyOf(catId, itemId)]: value }));

  const handleSave = () => {
    const entries: HitEntry[] = [];
    for (const cat of settings.categories) {
      for (const item of cat.items) {
        const v = values[keyOf(cat.id, item.id)];
        if (!v) continue;
        const { attempts, hits, sets } = itemTotals(v);
        if (attempts <= 0) continue;
        entries.push({
          id: uid("entry"),
          categoryId: cat.id,
          categoryName: cat.name,
          categoryType: cat.type,
          itemId: item.id,
          label: item.label,
          attempts,
          hits: Math.min(hits, attempts),
          sets,
          setLog: v.setLog,
        });
      }
    }

    const now = Date.now();
    const record: PracticeRecord = {
      id: editingId ?? uid("rec"),
      date,
      entries,
      game,
      achievements: flags,
      note: note.trim(),
      images,
      createdAt: now,
      updatedAt: now,
    };
    upsertRecord(record);
    setSaved(true);
    setTimeout(() => router.push("/history"), 650);
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        kicker="Record"
        title="練習を記録"
        action={<CategoryManager />}
      />

      {/* Date + summary */}
      <GlassCard strong className="flex items-center justify-between p-4">
        <label className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5">
            <CalendarDays className="h-5 w-5 text-cyan-300" />
          </span>
          <input
            type="date"
            value={date}
            max={toISODate()}
            onChange={(e) => setDate(e.target.value)}
            className="tnum bg-transparent text-base font-semibold text-foreground outline-none"
          />
        </label>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-widest text-muted">
            本日の投数
          </p>
          <p className="tnum text-xl font-bold text-cyan-300">
            {totalThrows.toLocaleString()}
          </p>
        </div>
      </GlassCard>

      {/* Categories */}
      <div className="space-y-4">
        {settings.categories.map((cat, i) => {
          const catValues: Record<string, ItemValue> = {};
          for (const item of cat.items) {
            const v = values[keyOf(cat.id, item.id)];
            if (v) catValues[item.id] = v;
          }
          return (
            <CategorySection
              key={cat.id}
              category={cat}
              values={catValues}
              delay={i * 0.05}
              onChange={(itemId, value) => setItem(cat.id, itemId, value)}
            />
          );
        })}
      </div>

      {/* Game */}
      <GameSection
        value={game}
        onChange={(patch) => setGame((prev) => ({ ...prev, ...patch }))}
      />

      {/* Achievements */}
      <div>
        <SectionTitle kicker="Highlights" title="実績" />
        <div className="grid grid-cols-2 gap-2">
          <Toggle
            label="Hat Trick"
            checked={flags.hatTrick}
            onChange={(v) => setFlags((p) => ({ ...p, hatTrick: v }))}
          />
          <Toggle
            label="Low Ton"
            checked={flags.lowTon}
            onChange={(v) => setFlags((p) => ({ ...p, lowTon: v }))}
          />
          <Toggle
            label="TON80"
            checked={flags.ton80}
            onChange={(v) => setFlags((p) => ({ ...p, ton80: v }))}
          />
          <Toggle
            label="White Horse"
            checked={flags.whiteHorse}
            onChange={(v) => setFlags((p) => ({ ...p, whiteHorse: v }))}
          />
        </div>
      </div>

      {/* Note */}
      <div>
        <SectionTitle kicker="Memo" title="自由メモ" />
        <GlassCard className="p-3">
          <div className="flex items-start gap-2">
            <NotebookPen className="mt-2 h-4 w-4 shrink-0 text-violet-300" />
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder="例）横ブレが多かった / 最初温まるまで時間がかかった / 3本目で力んだ"
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-foreground outline-none placeholder:text-white/25"
            />
          </div>
        </GlassCard>
      </div>

      {/* Images (Phase 2) */}
      <div>
        <SectionTitle
          kicker="Beta"
          title="着弾画像 / 写真"
          action={
            <span className="flex items-center gap-1 text-[10px] text-muted">
              <ImageIcon className="h-3 w-3" />
              画像解析
            </span>
          }
        />
        <ImageSection images={images} onChange={setImages} />
      </div>

      <motion.div whileTap={{ scale: 0.98 }}>
        <Button
          size="lg"
          variant={saved ? "gold" : "primary"}
          className="w-full"
          onClick={handleSave}
        >
          {saved ? (
            <>
              <Trophy className="h-5 w-5" />
              保存しました！
            </>
          ) : (
            <>
              <Save className="h-5 w-5" />
              {editingId ? "記録を更新" : "記録を保存"}
            </>
          )}
        </Button>
      </motion.div>
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense
      fallback={<div className="skeleton h-[60vh] w-full rounded-3xl" />}
    >
      <PracticeInner />
    </Suspense>
  );
}
