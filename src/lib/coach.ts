import type {
  CoachComment,
  CoachTone,
  PracticeRecord,
  Statistics,
} from "@/types";
import { recordTotalThrows, toDailyStat } from "./stats";
import { uid } from "./utils";

function mk(text: string, tone: CoachTone): CoachComment {
  return { id: uid("coach"), text, tone, createdAt: Date.now() };
}

/** Average of an array, ignoring null. */
function avg(values: (number | null)[]): number | null {
  const nums = values.filter((v): v is number => v !== null && !Number.isNaN(v));
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

/**
 * Heuristic "AI" coaching. Generates a prioritized list of comments by
 * comparing the latest record against recent history and inspecting notes.
 * Designed so it can later be swapped for a real LLM call with the same output.
 */
export function generateCoachComments(
  records: PracticeRecord[],
  stats: Statistics,
): CoachComment[] {
  const comments: CoachComment[] = [];
  if (records.length === 0) {
    return [
      mk(
        "ようこそ！最初の練習を記録して、成長の旅を始めましょう。",
        "neutral",
      ),
    ];
  }

  const sorted = [...records].sort((a, b) => (a.date < b.date ? 1 : -1));
  const latest = sorted[0];
  const latestStat = toDailyStat(latest);
  const prev = sorted.slice(1, 6).map(toDailyStat);

  // ----- Celebrations (highest priority) -----
  if (latest.achievements.ton80) {
    comments.push(
      mk("TON80達成おめでとうございます！最高のスローでした。", "celebrate"),
    );
  }
  if (latest.achievements.whiteHorse) {
    comments.push(mk("White Horse達成！クリケットの精度が光ります。", "celebrate"));
  }
  if (latest.achievements.hatTrick) {
    comments.push(mk("Hat Trick達成！Bullへの集中力が見事です。", "positive"));
  }

  // ----- Bull rate trend -----
  if (latestStat.bullRate !== null) {
    const prevBull = avg(prev.map((p) => p.bullRate));
    if (prevBull !== null) {
      const delta = latestStat.bullRate - prevBull;
      if (delta >= 2) {
        comments.push(
          mk(
            `Bull率が前回平均より ${delta.toFixed(1)}pt 改善しています。良い調子です！`,
            "positive",
          ),
        );
      } else if (delta <= -3) {
        comments.push(
          mk(
            "Bull率がやや低下しています。スタンスとリリースの再現性を確認しましょう。",
            "tip",
          ),
        );
      }
    } else if (latestStat.bullRate >= 30) {
      comments.push(mk("安定したBull率です。この感覚を維持しましょう。", "positive"));
    }
  }

  // ----- T20 / grouping trend -----
  const t20 = latestStat.tripleRates["T20"];
  if (typeof t20 === "number") {
    const prevT20 = avg(prev.map((p) => p.tripleRates["T20"] ?? null));
    if (prevT20 !== null && t20 - prevT20 >= 2) {
      comments.push(
        mk("T20のグルーピング能力が向上しています。狙いが安定してきました。", "positive"),
      );
    }
  }

  // ----- Rating trend -----
  if (latestStat.rating !== null) {
    const prevRating = avg(prev.map((p) => p.rating));
    if (prevRating !== null && latestStat.rating - prevRating >= 0.1) {
      comments.push(mk("Ratingが上昇傾向です。継続的な練習が実を結んでいます。", "positive"));
    }
  }

  // ----- Note-based tips (keyword heuristics) -----
  const note = latest.note.toLowerCase();
  const noteRaw = latest.note;
  if (/(横ブレ|横ぶれ|よこぶれ)/.test(noteRaw)) {
    comments.push(
      mk("横ブレが気になるようです。リリースタイミングとグリップ圧を確認しましょう。", "tip"),
    );
  }
  if (/(縦ブレ|縦ぶれ)/.test(noteRaw)) {
    comments.push(
      mk("縦ブレはテイクバックの深さが原因のことが多いです。一定にする意識を。", "tip"),
    );
  }
  if (/(温ま|ウォーム|warm)/.test(noteRaw + note)) {
    comments.push(
      mk("ウォームアップ後に精度が高い傾向があります。投げ込み前の準備を大切に。", "tip"),
    );
  }
  if (/(力ん|りきん|肘|ひじ)/.test(noteRaw)) {
    comments.push(
      mk("力みや肘の落ちが見られるようです。脱力と肘の高さを意識しましょう。", "tip"),
    );
  }

  // ----- Image analysis insight (Phase 2) -----
  const analyzed = (latest.images ?? []).find((img) => img.analysis);
  if (analyzed?.analysis) {
    comments.push(mk(`着弾解析より: ${analyzed.analysis.comment}`, "tip"));
  }

  // ----- Volume / consistency -----
  if (stats.currentStreak >= 3) {
    comments.push(
      mk(`${stats.currentStreak}日連続で練習中です。習慣化が成長の鍵です。`, "positive"),
    );
  }
  const throws = recordTotalThrows(latest);
  if (throws >= 300) {
    comments.push(mk(`本日は${throws}投の練習量。圧倒的な努力です。`, "positive"));
  }

  if (comments.length === 0) {
    comments.push(
      mk("記録を継続することで、成長が数値で見えてきます。今日もナイスダーツ！", "neutral"),
    );
  }

  // De-duplicate and cap.
  const seen = new Set<string>();
  return comments.filter((c) => {
    if (seen.has(c.text)) return false;
    seen.add(c.text);
    return true;
  });
}
