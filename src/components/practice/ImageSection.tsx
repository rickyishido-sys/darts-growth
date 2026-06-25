"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ImagePlus,
  Trash2,
  ScanSearch,
  Loader2,
  ImageIcon,
} from "lucide-react";
import type { PracticeImage, PracticeImageType } from "@/types";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { fileToCompressedDataUrl } from "@/lib/image";
import { analyzeDartsImage } from "@/lib/imageAnalysis";
import { uid, cn } from "@/lib/utils";
import { AnalysisCard } from "./AnalysisCard";

const TYPE_OPTIONS: { value: PracticeImageType; label: string }[] = [
  { value: "dartslive3", label: "DARTSLIVE3" },
  { value: "board_photo", label: "Board Photo" },
  { value: "other", label: "Other" },
];

export function ImageSection({
  images,
  onChange,
}: {
  images: PracticeImage[];
  onChange: (images: PracticeImage[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const update = (id: string, patch: Partial<PracticeImage>) =>
    onChange(images.map((img) => (img.id === id ? { ...img, ...patch } : img)));

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const added: PracticeImage[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        const dataUrl = await fileToCompressedDataUrl(file);
        added.push({
          id: uid("img"),
          type: "dartslive3",
          name: file.name,
          dataUrl,
          createdAt: Date.now(),
        });
      }
      onChange([...images, ...added]);
    } catch {
      setError("画像の処理に失敗しました。別の画像でお試しください。");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const runAnalysis = async (img: PracticeImage) => {
    setAnalyzingId(img.id);
    setError(null);
    try {
      const analysis = await analyzeDartsImage(img.dataUrl, img.id);
      update(img.id, { analysis });
    } catch {
      setError("解析に失敗しました。鮮明な着弾画像で再度お試しください。");
    } finally {
      setAnalyzingId(null);
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {images.length === 0 ? (
        <GlassCard
          interactive
          className="flex cursor-pointer flex-col items-center gap-2 p-6 text-center"
          onClick={() => inputRef.current?.click()}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10">
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin text-cyan-300" />
            ) : (
              <ImagePlus className="h-5 w-5 text-cyan-300" />
            )}
          </div>
          <p className="text-sm font-semibold text-foreground">
            着弾画像 / ボード写真を追加
          </p>
          <p className="text-[11px] text-muted">
            DARTSLIVE3の着弾画像は赤い着弾点を解析できます（Beta）
          </p>
        </GlassCard>
      ) : (
        <>
          <div className="space-y-3">
            {images.map((img) => (
              <ImageItem
                key={img.id}
                image={img}
                analyzing={analyzingId === img.id}
                onTypeChange={(type) => update(img.id, { type })}
                onAnalyze={() => runAnalysis(img)}
                onDelete={() =>
                  onChange(images.filter((i) => i.id !== img.id))
                }
              />
            ))}
          </div>
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            画像を追加
          </Button>
        </>
      )}

      {error && (
        <p className="text-center text-xs text-rose-300">{error}</p>
      )}
    </div>
  );
}

function ImageItem({
  image,
  analyzing,
  onTypeChange,
  onAnalyze,
  onDelete,
}: {
  image: PracticeImage;
  analyzing: boolean;
  onTypeChange: (type: PracticeImageType) => void;
  onAnalyze: () => void;
  onDelete: () => void;
}) {
  return (
    <GlassCard className="overflow-hidden p-3">
      {/* Preview with optional hit overlay */}
      <div className="relative overflow-hidden rounded-2xl bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.dataUrl}
          alt={image.name}
          className="h-48 w-full object-contain"
        />
        {image.analysis && (
          <div className="pointer-events-none absolute inset-0">
            {image.analysis.detectedHits.map((p) => (
              <span
                key={p.id}
                className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-white/70"
                style={{
                  left: `${p.x * 100}%`,
                  top: `${p.y * 100}%`,
                  background: "rgba(34,211,238,0.9)",
                }}
              />
            ))}
          </div>
        )}
        <button
          onClick={onDelete}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-xl bg-black/60 text-rose-300 backdrop-blur"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Type selector */}
      <div className="mt-3 flex gap-1.5">
        {TYPE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onTypeChange(opt.value)}
            className={cn(
              "flex-1 rounded-xl px-2 py-2 text-[11px] font-semibold transition-all",
              image.type === opt.value
                ? "bg-cyan-400 text-black"
                : "bg-white/5 text-muted ring-1 ring-white/10",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Analyze action */}
      {image.type === "dartslive3" ? (
        <Button
          variant={image.analysis ? "ghost" : "primary"}
          size="sm"
          className="mt-3 w-full"
          onClick={onAnalyze}
          disabled={analyzing}
        >
          {analyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              解析中...
            </>
          ) : (
            <>
              <ScanSearch className="h-4 w-4" />
              {image.analysis ? "再解析する" : "着弾を解析する"}
            </>
          )}
        </Button>
      ) : (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted">
          <ImageIcon className="h-3.5 w-3.5" />
          解析はDARTSLIVE3の着弾画像のみ対応しています
        </p>
      )}

      <AnimatePresence>
        {image.analysis && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3"
          >
            <AnalysisCard analysis={image.analysis} />
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
