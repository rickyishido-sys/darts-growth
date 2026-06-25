"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Trash2, X, Settings2, GripVertical } from "lucide-react";
import type { CategoryDef } from "@/types";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { uid } from "@/lib/utils";

const ACCENTS: CategoryDef["accent"][] = [
  "blue",
  "green",
  "gold",
  "red",
  "purple",
];
const accentDot: Record<CategoryDef["accent"], string> = {
  blue: "bg-cyan-400",
  green: "bg-emerald-400",
  gold: "bg-amber-400",
  red: "bg-rose-400",
  purple: "bg-violet-400",
};

export function CategoryManager() {
  const { settings, upsertCategory, deleteCategory } = useStore();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="glass flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-medium text-foreground"
      >
        <Settings2 className="h-4 w-4 text-cyan-300" />
        カテゴリ編集
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="glass-strong relative z-10 max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] p-5 sm:rounded-[2rem]"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">練習カテゴリの編集</h2>
                <button
                  onClick={() => setOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                {settings.categories.map((cat) => (
                  <CategoryEditor
                    key={cat.id}
                    category={cat}
                    onSave={upsertCategory}
                    onDelete={cat.removable ? () => deleteCategory(cat.id) : undefined}
                  />
                ))}
              </div>

              <Button
                variant="ghost"
                className="mt-4 w-full"
                onClick={() =>
                  upsertCategory({
                    id: uid("cat"),
                    name: "新しいカテゴリ",
                    type: "custom",
                    accent: ACCENTS[Math.floor(Math.random() * ACCENTS.length)],
                    removable: true,
                    items: [{ id: uid("item"), label: "項目1" }],
                  })
                }
              >
                <Plus className="h-4 w-4" />
                カテゴリを追加
              </Button>

              <Button className="mt-3 w-full" onClick={() => setOpen(false)}>
                完了
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function CategoryEditor({
  category,
  onSave,
  onDelete,
}: {
  category: CategoryDef;
  onSave: (c: CategoryDef) => void;
  onDelete?: () => void;
}) {
  const update = (patch: Partial<CategoryDef>) =>
    onSave({ ...category, ...patch });

  const updateItem = (id: string, label: string) =>
    update({
      items: category.items.map((it) => (it.id === id ? { ...it, label } : it)),
    });

  const addItem = () =>
    update({
      items: [...category.items, { id: uid("item"), label: "新項目" }],
    });

  const removeItem = (id: string) =>
    update({ items: category.items.filter((it) => it.id !== id) });

  return (
    <div className="rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/10">
      <div className="mb-2 flex items-center gap-2">
        <input
          value={category.name}
          onChange={(e) => update({ name: e.target.value })}
          className="min-w-0 flex-1 rounded-xl bg-white/5 px-3 py-2 text-sm font-semibold outline-none ring-1 ring-white/10 focus:ring-cyan-400/40"
        />
        {onDelete ? (
          <button
            onClick={onDelete}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ) : (
          <span className="text-[10px] text-muted">preset</span>
        )}
      </div>

      <div className="mb-2 flex gap-1.5">
        {ACCENTS.map((a) => (
          <button
            key={a}
            onClick={() => update({ accent: a })}
            className={`h-6 w-6 rounded-full ${accentDot[a]} ${
              category.accent === a
                ? "ring-2 ring-white/70"
                : "opacity-50"
            }`}
            aria-label={a}
          />
        ))}
      </div>

      <div className="space-y-1.5">
        {category.items.map((it) => (
          <div key={it.id} className="flex items-center gap-1.5">
            <GripVertical className="h-4 w-4 shrink-0 text-white/20" />
            <input
              value={it.label}
              onChange={(e) => updateItem(it.id, e.target.value)}
              className="min-w-0 flex-1 rounded-lg bg-white/5 px-2.5 py-1.5 text-sm outline-none ring-1 ring-white/10 focus:ring-cyan-400/40"
            />
            <button
              onClick={() => removeItem(it.id)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-muted"
              disabled={category.items.length <= 1}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={addItem}
        className="mt-2 flex items-center gap-1 text-xs text-cyan-300"
      >
        <Plus className="h-3.5 w-3.5" />
        項目を追加
      </button>
    </div>
  );
}
