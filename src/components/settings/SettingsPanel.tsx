"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { User, Download, Trash2, Info } from "lucide-react";
import { useStore } from "@/lib/store";
import { storage } from "@/lib/storage";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function SettingsPanel() {
  const { settings, updateSettings, resetAll } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);

  const exportData = () => {
    const blob = new Blob([storage.exportAll()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `darts-growth-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="pt-2">
      <SectionTitle kicker="Settings" title="設定" />
      <GlassCard className="space-y-4 p-4">
        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted">
            <User className="h-3.5 w-3.5" /> プレイヤー名
          </span>
          <input
            value={settings.displayName}
            onChange={(e) => updateSettings({ displayName: e.target.value })}
            className="w-full rounded-2xl bg-white/5 px-4 py-3 text-sm font-semibold outline-none ring-1 ring-white/10 focus:ring-cyan-400/40"
            placeholder="あなたの名前"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <Button variant="ghost" onClick={exportData}>
            <Download className="h-4 w-4" />
            バックアップ
          </Button>
          <Button variant="ghost" onClick={() => setConfirmReset(true)}>
            <Trash2 className="h-4 w-4 text-rose-300" />
            データ削除
          </Button>
        </div>

        <div className="flex items-start gap-2 rounded-2xl bg-white/[0.02] p-3">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
          <p className="text-[11px] leading-relaxed text-muted">
            データはこの端末のローカルに保存されます。アプリを削除すると失われるため、
            定期的にバックアップを取得してください。将来はクラウド同期に対応予定です。
          </p>
        </div>
      </GlassCard>

      <AnimatePresence>
        {confirmReset && (
          <motion.div
            className="fixed inset-0 z-[95] flex items-center justify-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setConfirmReset(false)}
            />
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className="glass-strong relative z-10 w-full max-w-xs rounded-3xl p-6 text-center"
            >
              <Trash2 className="mx-auto h-8 w-8 text-rose-300" />
              <h3 className="mt-3 text-base font-bold">全データを削除しますか？</h3>
              <p className="mt-1 text-xs text-muted">
                すべての練習記録と実績が削除されます。
              </p>
              <div className="mt-5 flex gap-2">
                <Button
                  variant="ghost"
                  className="flex-1"
                  onClick={() => setConfirmReset(false)}
                >
                  キャンセル
                </Button>
                <Button
                  variant="danger"
                  className="flex-1"
                  onClick={() => {
                    resetAll();
                    setConfirmReset(false);
                  }}
                >
                  削除
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
