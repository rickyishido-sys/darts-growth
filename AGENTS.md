# AGENTS.md

## Cursor Cloud specific instructions

`darts-growth` is a single, fully client-side Next.js 16 (App Router) PWA — an "AI darts coach". There is no backend, database, auth, or environment variables; all data persists in the browser's `localStorage`. The local "AI coach" and "image analysis" features are heuristics, not external API calls.

### Services
Only one service exists: the Next.js dev server. Standard scripts are in `package.json` (`dev`, `build`, `start`, `lint`). Run the dev server with `npm run dev` (http://localhost:3000).

### Non-obvious notes
- The service worker (`public/sw.js`) only registers in production (`ServiceWorkerRegister` returns early when `NODE_ENV !== "production"`). To validate PWA/offline behavior, use `npm run build && npm run start`, not `npm run dev`.
- `npm run lint` currently reports pre-existing `react-hooks/set-state-in-effect` warnings (0 errors). These are not blockers.
- There is no test framework configured; there are no automated tests.
- App state lives in `localStorage`, so to reset to a clean state clear site data in the browser.
