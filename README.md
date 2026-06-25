# Darts Growth

**練習を記録し、成長を可視化するAIダーツコーチ** — “ダーツ版 Strava + AIコーチ”

ダーツの *普段の練習* を記録・可視化し、AIコーチのフィードバックと実績バッジでモチベーションを高めるためのアプリです。ログイン不要・DB不要で、すべてのデータは端末の `localStorage` に保存されます。

![app icon](public/icons/icon-512.png)

## 特徴

- 🎯 **練習記録** — Bull / Triple / Double / Cricket / Game を日付ごとに記録（カテゴリは自由に追加・編集可能）
- 📈 **アナリティクス** — Bull率・T20率・Rating・Average・MPR などの推移をアニメーション付きグラフで表示（7 / 30 / 90日 / 全期間）
- 🏆 **実績バッジ** — 初回系・継続系・精度系・練習量系のバッジ。解除時は派手な演出、TON80 は特別演出
- 🤖 **AIコーチ** — 記録内容とメモから成長/改善ポイントを自動コメント生成
- 💎 **Dark Luxury UI** — Glassmorphism・ネオン・大きな数字・ページ遷移アニメーション。モバイルファースト
- 📱 **PWA対応** — ホーム画面に追加でき、オフラインでも起動可能

## 技術スタック

| 領域 | 採用技術 |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 |
| 言語 | TypeScript |
| スタイル | Tailwind CSS v4 |
| グラフ | Recharts 3 |
| アニメーション | Framer Motion |
| アイコン | lucide-react |
| 永続化 | localStorage（将来 Supabase へ移行しやすい設計） |

## セットアップ

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # 本番ビルド
npm run start   # 本番サーバー
npm run lint
```

## ディレクトリ構成

```
src/
├── app/
│   ├── layout.tsx            # ルートレイアウト（フォント / メタデータ / PWA / Providers）
│   ├── providers.tsx         # StoreProvider・下部ナビ・演出・SW登録をまとめるクライアント境界
│   ├── globals.css           # Dark Luxuryテーマ・glassユーティリティ・アニメーション
│   ├── page.tsx              # Home（Ratingヒーロー / 統計カード / AIコメント / 最新実績）
│   ├── practice/page.tsx     # 練習記録フォーム
│   ├── history/page.tsx      # 練習履歴（編集・削除）
│   ├── analytics/page.tsx    # 時系列グラフ
│   └── achievements/page.tsx # 実績一覧 + 設定
│
├── components/
│   ├── layout/               # BottomNav / PageTransition / CelebrationOverlay / SW登録
│   ├── ui/                   # GlassCard / Button / StatCard / AchievementBadge / SectionTitle ...
│   ├── home/                 # RatingHero / CoachCard
│   ├── practice/             # CategorySection / GameSection / NumberField / Toggle / CategoryManager
│   ├── charts/               # TrendChart（Recharts）
│   └── settings/             # SettingsPanel（名前 / バックアップ / 削除）
│
├── lib/
│   ├── store.tsx             # React Context データストア（CRUD・派生値・実績解除検知）
│   ├── storage.ts            # localStorage 入出力 + スキーマバージョン
│   ├── stats.ts              # 統計計算（Bull率・連続日数・推移など）
│   ├── coach.ts              # AIコーチのコメント生成（ヒューリスティック）
│   ├── achievements.ts       # 実績定義と評価ロジック
│   ├── presets.ts            # プリセットカテゴリ / 初期設定
│   └── utils.ts              # 汎用ヘルパー（日付・率計算・cn など）
│
└── types/index.ts            # ドメイン型（PracticeRecord / CategoryDef / Achievement ...）

public/
├── manifest.webmanifest      # PWAマニフェスト
├── sw.js                     # サービスワーカー（アプリシェルキャッシュ）
└── icons/                    # アプリアイコン（svg / 192 / 512 / apple-touch）
```

## データモデル（型）

`src/types/index.ts` に集約：

- `PracticeRecord` — 1日の記録（entries・game・achievements・note）
- `CategoryDef` / `CategoryItemDef` — 編集可能な練習カテゴリ
- `HitEntry` — 投数 / ヒット数のエントリ
- `GameStats` — Count-Up / 01 Average / First9 / Cricket MPR / Rating
- `AchievementFlags` — Hat Trick / Low Ton / TON80 / White Horse
- `Statistics` / `DailyStat` — 集計結果
- `AchievementDef` / `AchievementState` — 実績定義と状態
- `CoachComment` — AIコメント
- `UserSettings` — プレイヤー名・カテゴリ・解除済み実績

## 将来構想（設計済みの拡張ポイント）

データ層（`lib/storage.ts`）は I/O を 1 箇所に集約しているため、Supabase などのクラウドへ差し替えやすい構造です。

- **Phase 2**: 画像アップロード（DARTSLIVE3 等のスクショ保存、解析なし）
- **Phase 3**: 画像解析（着弾位置・ブレ方向・グルーピング傾向）
- **Phase 4**: AI画像解析（横ブレ・縦ブレ・グルーピング指数の算出）
- **Phase 5**: AIリアルタイムコーチ（カメラで着弾検知・スコア計算・自動記録）

`coach.ts` のインターフェース（記録 → コメント配列）を保てば、ヒューリスティックを実際の LLM 呼び出しに置き換え可能です。

## デプロイ（Vercel）

このリポジトリはリポジトリルートが Next.js プロジェクトです。

```bash
# Vercel CLI を使う場合
npx vercel        # プレビュー
npx vercel --prod # 本番
```

GitHub 連携の場合は、リポジトリを Import するだけで自動的に Next.js として検出・ビルドされます。追加の環境変数は不要です（localStorage 動作のため）。

---

データは端末ローカルにのみ保存されます。設定画面からいつでも JSON バックアップを取得できます。
