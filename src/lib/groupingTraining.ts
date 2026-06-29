import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  dataUrlToBlob,
  fileToCompressedDataUrl,
  normalizeImageFile,
} from "@/lib/image";

export type GroupingTrainingPhase = "start" | "end";
export type GroupingTrainingSource = "dgc" | "grouping_beta" | "misc";

export type SubmitGroupingTrainingInput = {
  file: File;
  userId: string;
  consent: boolean;
  phase?: GroupingTrainingPhase;
  source?: GroupingTrainingSource;
  checkDate?: string;
};

export type SubmitGroupingTrainingResult =
  | { ok: true; imageUrl: string }
  | { ok: false; error: string };

/** Remote upload is required when Supabase is configured in the app. */
export function groupingTrainingRequiresRemote(): boolean {
  return isSupabaseConfigured();
}

async function uploadGroupingTrainingImage(
  file: File,
  userId: string,
  phase?: GroupingTrainingPhase,
): Promise<string> {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error("supabase_not_configured");
  }

  const normalized = await normalizeImageFile(file);
  const dataUrl = await fileToCompressedDataUrl(normalized, 1200, 0.78);
  const blob = dataUrlToBlob(dataUrl);
  const path = `${userId}/${phase ?? "misc"}/${Date.now()}.jpg`;

  const { error } = await supabase.storage
    .from("grouping-training-images")
    .upload(path, blob, { contentType: "image/jpeg", upsert: false });

  if (error) {
    console.error("GROUPING_TRAINING_UPLOAD", error);
    throw new Error(`upload_failed:${error.message}`);
  }

  const { data } = supabase.storage
    .from("grouping-training-images")
    .getPublicUrl(path);

  return data.publicUrl;
}

export async function submitGroupingTrainingImage(
  input: SubmitGroupingTrainingInput,
): Promise<SubmitGroupingTrainingResult> {
  if (!input.consent) {
    return { ok: false, error: "consent_required" };
  }

  const supabase = getSupabase();
  if (!supabase) {
    return { ok: false, error: "supabase_not_configured" };
  }

  let imageUrl: string;
  try {
    imageUrl = await uploadGroupingTrainingImage(
      input.file,
      input.userId,
      input.phase,
    );
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "convert_failed") {
        return { ok: false, error: "convert_failed" };
      }
      if (err.message === "supabase_not_configured") {
        return { ok: false, error: "supabase_not_configured" };
      }
      if (err.message.startsWith("upload_failed:")) {
        return { ok: false, error: "upload_failed" };
      }
    }
    console.error("GROUPING_TRAINING_UPLOAD", err);
    return { ok: false, error: "upload_failed" };
  }

  const deviceInfo =
    typeof navigator === "undefined"
      ? "unknown"
      : `${navigator.userAgent} | ${navigator.language}`;

  const { error } = await supabase.from("grouping_training_images").insert({
    user_id: input.userId,
    image_url: imageUrl,
    consent: true,
    device_info: deviceInfo,
    analysis_status: "pending",
    capture_phase: input.phase ?? null,
    source: input.source ?? "dgc",
    check_date: input.checkDate ?? null,
  });

  if (error) {
    console.error("GROUPING_TRAINING_DB", error);
    return { ok: false, error: error.message };
  }

  console.info("GROUPING_TRAINING_SAVED", {
    userId: input.userId,
    phase: input.phase,
    source: input.source,
    checkDate: input.checkDate,
  });

  return { ok: true, imageUrl };
}
