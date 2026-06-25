import type { BiasDirection, HitImageAnalysis, HitPoint } from "@/types";
import { loadImage } from "./image";
import { clamp, uid } from "./utils";

// ---- Tunables (beta heuristics) ----
const ANALYZE_MAX_DIM = 480; // downscale for speed
const MIN_CLUSTER_PX = 2;
const MAX_CLUSTERS = 120;
const BIAS_THRESHOLD = 0.06; // normalized units
const GROUPING_SCALE = 0.45; // meanDist that maps to score 0

/** Is a pixel "red/pink" (a DARTSLIVE3 impact dot)? */
function isImpactColor(r: number, g: number, b: number): boolean {
  if (r < 110) return false;
  if (r - g < 40) return false; // must be clearly more red than green
  if (g > r * 0.78) return false;
  if (b > r * 0.92) return false; // allow pink (moderate blue) but not magenta-white
  return true;
}

interface Cluster {
  cx: number;
  cy: number;
  area: number;
}

/** 8-connected component labeling over a red-pixel mask. */
function findClusters(
  data: Uint8ClampedArray,
  w: number,
  h: number,
): Cluster[] {
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    if (isImpactColor(data[o], data[o + 1], data[o + 2])) mask[i] = 1;
  }

  const visited = new Uint8Array(w * h);
  const stack: number[] = [];
  const clusters: Cluster[] = [];
  const maxArea = w * h * 0.03; // ignore large red regions (logos/labels)

  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || visited[i]) continue;
    stack.length = 0;
    stack.push(i);
    visited[i] = 1;
    let sx = 0;
    let sy = 0;
    let n = 0;
    while (stack.length) {
      const p = stack.pop() as number;
      const px = p % w;
      const py = (p / w) | 0;
      sx += px;
      sy += py;
      n += 1;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = px + dx;
          const ny = py + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const np = ny * w + nx;
          if (mask[np] && !visited[np]) {
            visited[np] = 1;
            stack.push(np);
          }
        }
      }
    }
    if (n >= MIN_CLUSTER_PX && n <= maxArea) {
      clusters.push({ cx: sx / n, cy: sy / n, area: n });
    }
  }

  // Keep the most prominent clusters.
  return clusters.sort((a, b) => b.area - a.area).slice(0, MAX_CLUSTERS);
}

function std(values: number[], mean: number): number {
  if (values.length < 2) return 0;
  const v =
    values.reduce((acc, x) => acc + (x - mean) * (x - mean), 0) /
    values.length;
  return Math.sqrt(v);
}

function deriveBias(avgX: number, avgY: number): BiasDirection {
  const horiz = avgX > BIAS_THRESHOLD ? "right" : avgX < -BIAS_THRESHOLD ? "left" : "";
  const vert = avgY > BIAS_THRESHOLD ? "up" : avgY < -BIAS_THRESHOLD ? "down" : "";
  if (!horiz && !vert) return "center";
  if (horiz && vert) return `${vert === "up" ? "upper" : "lower"}_${horiz}` as BiasDirection;
  return (horiz || vert) as BiasDirection;
}

function buildComment(
  hitCount: number,
  groupingScore: number,
  spreadX: number,
  spreadY: number,
  bias: BiasDirection,
): string {
  if (hitCount < 2) {
    return "着弾点を十分に検出できませんでした。明るく鮮明なDARTSLIVE3の着弾画像で再度お試しください。";
  }
  if (groupingScore < 35) {
    return "着弾点が広く散っています。まずはスコアよりも3本を集める意識で練習しましょう。";
  }
  if (spreadX > spreadY * 1.35) {
    return "横方向へのブレが大きく出ています。リリースタイミングとフォロースルーの方向を確認しましょう。";
  }
  if (spreadY > spreadX * 1.35) {
    if (bias === "up" || bias === "upper_right" || bias === "upper_left") {
      return "上方向への抜けが多い傾向です。力みや肩の上がりに注意してください。";
    }
    return "縦方向へのブレが大きく出ています。テイクバックの深さとリリースの高さを一定にしましょう。";
  }
  if (groupingScore >= 65) {
    return "中央付近にまとまっています。フォームの再現性が高まっています。";
  }
  return "横・縦バランス型のばらつきです。基礎フォームを維持しながらグルーピングを高めていきましょう。";
}

/**
 * Analyse a DARTSLIVE3 impact image. Best-effort / beta: detects red impact
 * dots, estimates the board center as the image center, and reports dispersion.
 */
export async function analyzeDartsImage(
  dataUrl: string,
  imageId: string,
): Promise<HitImageAnalysis> {
  const img = await loadImage(dataUrl);
  const scale = Math.min(1, ANALYZE_MAX_DIM / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvasを初期化できませんでした");
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const clusters = findClusters(data, w, h);

  // Board center ~ image center; radius ~ half of the shorter edge.
  const cx = w / 2;
  const cy = h / 2;
  const radius = (Math.min(w, h) / 2) * 0.96;

  const hits: HitPoint[] = clusters.map((c) => ({
    id: uid("hit"),
    x: c.cx / w,
    y: c.cy / h,
    normalizedX: (c.cx - cx) / radius,
    normalizedY: (cy - c.cy) / radius, // invert so +y = up
    confidence: clamp(0.3 + Math.min(c.area, 30) / 40, 0.3, 0.95),
  }));

  const hitCount = hits.length;
  const nx = hits.map((p) => p.normalizedX);
  const ny = hits.map((p) => p.normalizedY);
  const averageX = hitCount ? nx.reduce((a, b) => a + b, 0) / hitCount : 0;
  const averageY = hitCount ? ny.reduce((a, b) => a + b, 0) / hitCount : 0;
  const spreadX = std(nx, averageX);
  const spreadY = std(ny, averageY);

  // Mean radial distance from the cluster centroid -> grouping index.
  const meanDist = hitCount
    ? hits.reduce(
        (acc, p) =>
          acc +
          Math.hypot(p.normalizedX - averageX, p.normalizedY - averageY),
        0,
      ) / hitCount
    : 1;
  const groupingScore = Math.round(
    clamp(100 * (1 - meanDist / GROUPING_SCALE), 0, 100),
  );

  const bias = deriveBias(averageX, averageY);

  // Confidence reflects how reliable this estimate is (beta).
  let confidence = 0.35;
  if (hitCount >= 4) confidence += 0.2;
  if (hitCount >= 8) confidence += 0.2;
  if (hitCount >= 15) confidence += 0.1;
  if (hitCount < 3) confidence = 0.2;
  if (meanDist > 0.6) confidence -= 0.15;
  confidence = clamp(confidence, 0.1, 0.92);

  const comment = buildComment(hitCount, groupingScore, spreadX, spreadY, bias);

  return {
    id: uid("analysis"),
    imageId,
    detectedHits: hits,
    hitCount,
    averageX,
    averageY,
    spreadX,
    spreadY,
    biasDirection: bias,
    groupingScore,
    confidence,
    comment,
    createdAt: Date.now(),
  };
}

// ---- Display helpers ----

export const BIAS_LABEL: Record<BiasDirection, string> = {
  center: "中央寄り",
  right: "右寄り",
  left: "左寄り",
  up: "上寄り",
  down: "下寄り",
  upper_right: "右上寄り",
  upper_left: "左上寄り",
  lower_right: "右下寄り",
  lower_left: "左下寄り",
};

export function spreadDescription(spreadX: number, spreadY: number): string {
  if (spreadX > spreadY * 1.35) return "横ブレが大きい";
  if (spreadY > spreadX * 1.35) return "縦ブレが大きい";
  return "バランス型";
}

/** Human-friendly offset (scaled ~ -10..10) for the average position display. */
export function offsetLabel(value: number): { dir: string; mag: string } {
  const scaled = value * 10;
  return { dir: scaled >= 0 ? "+" : "", mag: scaled.toFixed(1) };
}

export const ANALYSIS_DISCLAIMER =
  "この解析は画像内の全着弾点の散らばりを元にした推定です。3本ごとの正確なグルーピングではありません。";
