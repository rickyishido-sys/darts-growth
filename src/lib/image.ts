/**
 * Client-only image helpers. Loads files and compresses them to a
 * reasonably small Data URL so localStorage isn't blown out.
 */

const HEIC_TYPES = new Set(["image/heic", "image/heif"]);
const HEIC_EXT = /\.(heic|heif)$/i;

export function isSupportedImageFile(file: File): boolean {
  if (file.type.startsWith("image/")) return true;
  return HEIC_EXT.test(file.name);
}

function isHeicFile(file: File): boolean {
  const type = file.type.toLowerCase();
  return HEIC_TYPES.has(type) || HEIC_EXT.test(file.name);
}

/** Convert HEIC/HEIF from iPhone camera rolls to JPEG before canvas processing. */
export async function normalizeImageFile(file: File): Promise<File> {
  if (!isHeicFile(file)) return file;

  const heic2any = (await import("heic2any")).default;
  try {
    const converted = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.92,
    });
    const blob = Array.isArray(converted) ? converted[0] : converted;
    const baseName = file.name.replace(HEIC_EXT, "") || "photo";
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch (err) {
    console.error("HEIC_CONVERT", err);
    throw new Error("convert_failed");
  }
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("画像の読み込みに失敗しました"));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("ファイルの読み込みに失敗しました"));
    reader.readAsDataURL(file);
  });
}

function estimateDataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(",");
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  return Math.round((base64.length * 3) / 4);
}

/** Convert a data URL to Blob without fetch(), which can fail in some browsers. */
export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mime = /data:([^;]+)/.exec(header)?.[1] ?? "image/jpeg";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Compress an uploaded image: downscale to `maxDim` on the longest edge and
 * re-encode as JPEG. Keeps Data URLs small enough for localStorage.
 */
export async function fileToCompressedDataUrl(
  file: File,
  maxDim = 1000,
  quality = 0.72,
): Promise<string> {
  const normalized = await normalizeImageFile(file);
  const raw = await readFileAsDataUrl(normalized);
  try {
    const img = await loadImage(raw);
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return raw;
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", quality);
  } catch {
    return raw;
  }
}

export type CompressedImage = {
  dataUrl: string;
  original: { width: number; height: number; size: number; type: string };
  resized: { width: number; height: number; size: number };
};

export async function fileToCompressedImage(
  file: File,
  maxDim = 720,
  quality = 0.62,
): Promise<CompressedImage> {
  const normalized = await normalizeImageFile(file);
  const originalMeta = {
    width: 0,
    height: 0,
    size: normalized.size,
    type: normalized.type,
  };

  const raw = await readFileAsDataUrl(normalized);
  const img = await loadImage(raw);
  originalMeta.width = img.width;
  originalMeta.height = img.height;

  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      dataUrl: raw,
      original: originalMeta,
      resized: { width: img.width, height: img.height, size: estimateDataUrlBytes(raw) },
    };
  }

  ctx.drawImage(img, 0, 0, w, h);
  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  return {
    dataUrl,
    original: originalMeta,
    resized: { width: w, height: h, size: estimateDataUrlBytes(dataUrl) },
  };
}
