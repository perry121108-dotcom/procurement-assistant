# PROJECT_RULES — 採購專案管理助理

> 本檔為 Architect 階段凍結的工程鐵律，Builder/Tester 必須遵守。
> 與 `agent-core` 五道閘口一致；違反者在 commit 前一毫秒 `exit 1`。

## 1. 分層架構
- `src/types.ts` — 全域強型別（領域實體）。
- `src/data/` — 靜態註冊表與種子（`status.ts` / `seed.ts`）。
- `src/lib/` — **純函式**（無 React、無 DOM 副作用例外見下）：`stats` / `calendar` / `exportExcel` / `projects` / `reminders` / `dates` / `focus` / `store`。
- `src/components/`、`src/views/` — React 元件（`.tsx`）。
- `src/App.tsx` — 狀態持有與 handler 編排。
- `tests/` — 僅覆蓋 `src/lib/` 純函式（node 環境，免 jsdom）。

## 2. 幾何約束（Geometry Gate, Tier 2）
- **僅 `.ts`/`.js` 受掃描**：巢狀 `{}` 深度 ≤ 4、任一 `{...}` 區塊有效行 ≤ 60。
- **邏輯放 `.ts`，JSX 放 `.tsx`**（`.tsx` 不受幾何閘掃描，但仍須整潔）。
- `[]` 不計入深度，深層資料字面量請拆**頂層 const**（見 `seed.ts`）。
- 測試：**fixture 置於模組頂層**，避免在 `describe→it→物件字面量` 內疊出深度 >4；每個 `describe` 區塊 ≤ 60 有效行（必要時拆多個 describe）。

## 3. 日期政策（Phase 3 風險首位）
- 一律使用 **date-only `YYYY-MM-DD` 字串**，不依賴 `Date` 的時區/時刻。
- 日期運算集中於 `src/lib/dates.ts` 純函式；以 UTC 建構 `Date` 僅作算術，輸出仍為字串。
- **`today` 一律以參數注入**到純函式，禁止在 `lib/` 內直接呼叫 `new Date()` 做業務判斷（僅 `dates.today()` 一處封裝系統日，供 App 注入）。測試一律傳固定 `today`。

## 4. 不可變更新
- 所有 projects/state 變更皆走 `src/lib/projects.ts`（或新 reducer）之**不可變純函式**；元件不得就地 mutate。

## 5. 持久化隔離
- 透過 `Store` 介面存取持久層；預設 `localStorage` 實作。Phase 6 換成 REST client 時**不得改動元件**，僅替換 Store 實作。

## 6. 測試與證據（Forgery Oracle, Tier 4）
- `npm test` 用 `vitest run --reporter=verbose`：per-case `✓` 數**必須等於** `Tests N passed (N)`。
- 貼入 WORKLOG `<Execution_Evidence>` 的 log **不得含其他以 `✓` 開頭的行**（例如 `vite build` 的 `✓ N modules transformed` 必須排除）。
- 證據須為真實終端輸出；附 `shadow_token`（見 `scripts/gen-evidence.mjs`），於 1 分鐘窗內跑 `agent-core check`。

## 7. 治理流程（每個 Phase 開工）
1. 在 `TASK.md` 寫 `- [x] ARCH_PLAN <slug>: <intent>`（Intent Gate, Tier 1）。
2. baseline commit 既有狀態 → `git add src tests` 讓變更集逐檔可見。
3. 實作 → `tsc --noEmit` / `vite build` / `vitest` 三綠。
4. `node scripts/gen-evidence.mjs` 生成證據+token → `agent-core check` 綠 → 提交。

## 8. 相依與型別共用
- 後端（Phase 6）採 Node + TS，與前端共用領域型別（`Project`/`Task`/`Reminder`）。
