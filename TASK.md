# TASK

> 沙盒：本目錄
> 狀態圖例：`[ ]` 待辦 ｜ `[/]` 進行中 ｜ `[x]` 完成（測試＋WORKLOG 雙綠才可勾選）

## Phase 1 — Project Bootstrap

- [x] **T1** 透過 `agent-core init` 完成治理層注入
- [/] **T2** 在 `WORKLOG.md` 補上首次任務的 `<Execution_Evidence>`
- [ ] **T3** 執行 `agent-core check` 驗證強型別不變式

## Phase 2 — 採購助理前端 (React + Vite + TS + Tailwind)

依 `design_handoff_procurement_assistant/README.md` 高擬真設計稿，重建為可建置的真實前端。
資料先放記憶體（`src/data/seed.ts`），後端 / DB / XLSX 匯出依 `scheme_one_proposal.pdf` 留待後續 Phase。

### Acceptance Criteria
- [ ] **AC1** `npm run build`（`tsc -b` + `vite build`）exit=0
- [ ] **AC2** `npm test`（vitest）純邏輯測試全綠：projectStats / 行事曆網格 / 週報列展平
- [ ] **AC3** 三畫面到位：專案儀表板（統計卡＋追蹤表＋今日焦點）、整合行事曆、時效參數設定
- [ ] **AC4** 互動：狀態下拉即時更新、備註雙擊編輯、新增專案、今日焦點跳轉高亮、匯出週報

### ARCH_PLAN (Intent Gate 前置設計錨定)

- [x] ARCH_PLAN procurement-frontend: 在 `src/` 建立分層架構 —
  `types.ts`（Project/Stage/Task 強型別）；
  `data/`（status 註冊表 + seed 種子資料，stages 拆頂層 const 以守 ≤60 行/塊）；
  `lib/`（純函式：`stats.ts` 統計、`calendar.ts` 月網格、`exportExcel.ts` 週報展平與 HTML 表）；
  `components/`（StatusPill/StatusSelect/RemarksCell/Sidebar/TopBar/Toast/AddProjectModal，皆 `.tsx`）；
  `views/`（Dashboard + board/{StatCards,TrackingTable,DailyFocus}、CalendarView、LeadTimeView）；
  `App.tsx` 持有 projects/view/toast/modal/highlight 記憶體狀態與 setStatus/setRemark/createProject/exportExcel/jumpTo handler。
  測試置於 `tests/`，僅覆蓋 `lib/` 純函式（node 環境，免 jsdom）。
  幾何約束：邏輯放 `.ts`（巢深≤4、區塊≤60 有效行），JSX 放 `.tsx`。
