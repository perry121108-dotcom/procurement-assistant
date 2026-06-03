# TASK

> 沙盒：本目錄
> 狀態圖例：`[ ]` 待辦 ｜ `[/]` 進行中 ｜ `[x]` 完成（測試＋WORKLOG 雙綠才可勾選）

## Phase 1 — Project Bootstrap

- [x] **T1** 透過 `agent-core init` 完成治理層注入
- [x] **T2** 在 `WORKLOG.md` 補上首次任務的 `<Execution_Evidence>`
- [x] **T3** 執行 `agent-core check` 驗證強型別不變式（PASS role=Builder next=Tester）

## Phase 2 — 採購助理前端 (React + Vite + TS + Tailwind)

依 `design_handoff_procurement_assistant/README.md` 高擬真設計稿，重建為可建置的真實前端。
資料先放記憶體（`src/data/seed.ts`），後端 / DB / XLSX 匯出依 `scheme_one_proposal.pdf` 留待後續 Phase。

### Acceptance Criteria
- [x] **AC1** `npm run build`（`tsc --noEmit` + `vite build`）exit=0
- [x] **AC2** `npm test`（vitest）純邏輯測試全綠：25 案（stats / calendar / exportExcel / projects）
- [x] **AC3** 三畫面到位：專案儀表板（統計卡＋追蹤表＋今日焦點）、整合行事曆、時效參數設定
- [x] **AC4** 互動：狀態下拉即時更新、備註雙擊編輯、新增專案、今日焦點跳轉高亮、匯出週報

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

---

### Fixes
- [x] ARCH_PLAN fix-calendar-legend-colors: 行事曆圖例改由 `projects` 動態產生（移除寫死的 趣氪/聲寶）+ 逾期紅色 key；
  新增 `src/data/palette.ts`（`PROJECT_ACCENTS` 輪播色盤 + `pickAccent(i)`）；`makeProject` 接受 accent，
  memory/prisma `createProject` 依現有專案數輪播指派色（取代固定 #0891b2）。改 `CalendarView`/`projects.ts`/repo + 測試。
- [x] ARCH_PLAN fix-calendar-today: CalendarView 改由 `today` prop 解析年/月/今日（移除寫死的 2026-06 / day 2），
  動態顯示當月並標今天；事件仍由 `projects` 衍生（清空看板後即無事件）。僅改 `src/views/CalendarView.tsx`。
- [x] ARCH_PLAN fix-project-menu-overlap: 專案 kebab 選單改用 React `createPortal` 渲染到 body +
  `position:fixed`（依按鈕 getBoundingClientRect 定位），跳出 `<table>` sticky 儲存格的 stacking context，
  解決下拉選單與相鄰階段欄文字重疊。僅改 `src/views/board/TrackingTable.tsx`（.tsx）。

## PM Roadmap（PM 評估排序，詳見 `shared/pm_out.json`）

> 優先序原則：錨定核心價值鏈「資料一致性 → 防呆提醒 → 一鍵真實週報」。
> 以 localStorage 先驗證領域模型，模型穩定後再升級後端 DB。
> 下列 Phase 開工時，由 Architect/Builder 補上對應 `- [x] ARCH_PLAN`。

### Phase 3 — 領域強化與持久化（P0）
讓核心防呆迴圈真正成立。
- [x] **B1** 任務日期模型 `completionDate` / `leadTimeDays` / 衍生 `triggerDate`
- [x] **B2** 提醒引擎純函式 `src/lib/reminders.ts`（`Trigger = Completion + LeadTime`，today 可注入）
- [x] **B3** localStorage 持久化（抽象 `Store` 介面，serialize round-trip 測試）
- [x] **B4** 今日焦點改由引擎驅動（followup ∪ 逾期 ∪ 即將到期）
- AC：重整不失資料；狀態變更自動推算追蹤日；`npm test`/`npm run build` 綠；`agent-core check` 綠

- [x] ARCH_PLAN phase-3-domain: 依 `shared/architect_out.json` 凍結契約實作 Phase 3 —
  新增 `src/lib/dates.ts`（date-only，today 注入）、`src/lib/reminders.ts`（`computeTriggerDate`/`classifyReminder`/`buildReminders`）、
  `src/lib/focus.ts`（`buildDailyFocus`，followup∪overdue∪dueSoon、taskId 去重、優先序 overdue>dueSoon>followup）、
  `src/lib/store.ts`（`Store` 介面＋`serialize`/`deserialize`＋localStorage 實作）；
  擴充 `src/types.ts`（Task.completionDate/leadTimeDays、Reminder/FocusEntry/PersistedState）、
  `src/data/seed.ts`（補 demo 日期）、`src/lib/projects.ts`（`setTaskStatus` 加 today 參數並自動補 completionDate、新增 setTaskCompletionDate/LeadTime）、
  `src/views/board/DailyFocus.tsx`（改用 buildDailyFocus）、`src/App.tsx`（store 載入/寫回、today 注入）。
  測試新增 dates/reminders/focus/store 並更新 projects。幾何約束：純函式以 flatMap/helper 拆解避免巢深>4。

### Phase 4 — 真實週報與資料化行事曆（P0/P1）
- [x] **B5** 真實 XLSX 匯出（**exceljs**，改自 SheetJS），逾期列淺紅
- [x] **B6** 行事曆事件由任務追蹤日 + 提醒衍生
- AC：輸出合格 `.xlsx` 且逾期標紅；行事曆事件來自資料

- [x] ARCH_PLAN phase-4-report-calendar: B5 改用 `exceljs`（SheetJS 社群版不支援儲存格填色，
  無法滿足逾期淺紅硬需求）。`src/lib/exportExcel.ts` 重寫：`buildReportRows(projects,{today,reminderLeadDays})`
  產出含 completionDate/triggerDate/overdue 的 `ReportRow[]`；`buildWorkbook(rows)` 回傳 exceljs Workbook，
  表頭藍底白字、逾期列 argb FFFFC7CE 淺紅；`downloadWeeklyReport` 改 async 輸出 .xlsx Blob。
  B6：`src/lib/calendar.ts` 新增 `tasksToEvents(projects,{today,reminderLeadDays})`（由 triggerDate 衍生事件、
  逾期紅、其餘 accent 色），移除靜態 CALENDAR_EVENTS；`CalendarView` 改吃 projects/today/reminderLeadDays props。
  測試重寫 exportExcel、擴充 calendar。幾何：exceljs 樣式以小 helper(styleHeader/fillRow)拆解守 depth≤4。

### Phase 5 — 編輯完整性與次要 UX（P1）
- [x] **B7** 專案/階段/任務完整 CRUD（不可變 reducer）

- [x] ARCH_PLAN phase-5-crud: B7 在 `src/lib/projects.ts` 新增不可變 reducer —
  renameProject/deleteProject、renameStage/deleteStage/addStage、renameTask/deleteTask/addTask（含 `freshId` 唯一 id）。
  新增 `src/components/InlineText.tsx`（點擊改名，Enter/blur 提交、Esc 取消）；
  重寫 `src/views/board/TrackingTable.tsx`：改吃 `BoardActions`，專案 spine 加 kebab 選單（改名/新增階段/刪除專案）、
  階段格加改名+刪除+「新增任務」、任務列名稱可改名並 hover 刪除。
  `Dashboard`/`App` 改傳 `actions` 物件。測試新增 `tests/crud.test.ts`（8 reducer + 不可變性）。
  幾何：reducer 以 mapStage/mapTaskInProjects helper 守 depth≤4。
- [x] **B8** 搜尋過濾　- [x] **B9** 通知中心（鈴鐺）　- [x] **B10** 時效參數接入引擎並持久化

- [x] ARCH_PLAN phase-5-discovery: 本增量交付 B8/B9/B10（B7 另闢增量）。
  新增 `src/lib/search.ts`（`filterBoard(projects,query)` 不可變過濾，命中專案名/標籤/編號或任務名/備註）、
  `src/lib/notifications.ts`（`buildNotifications` = reminders 中 overdue∪dueSoon）、
  `src/data/leadtime.ts`（`DEFAULT_LEAD_PARAMS` / `DEFAULT_REMINDER_LEAD_DAYS`）。
  擴充 `src/types.ts`（`LeadTimeParam`、`PersistedState.leadTimeParams?`）；
  `LeadTimeView` 改受控（params/reminderLeadDays 由 App 持有並持久化）；
  `TopBar` 搜尋改受控 + 鈴鐺下拉通知（點擊跳轉）；
  `App` 持有 query/reminderLeadDays(可變)/leadTimeParams 並存入 Store；Dashboard 表格吃 filterBoard 結果。
  測試新增 search/notifications 並擴充 store（leadTimeParams round-trip）。幾何：純函式以 map/filter helper 守 depth≤4。

- [x] ARCH_PLAN phase-5-bundle: exceljs 改 `await import('exceljs')` 動態載入（`buildWorkbook` 轉 async），
  從主 bundle 拆出獨立 chunk，僅匯出時載入。更新 exportExcel 測試為 async。

### Phase 6 — 後端升級（P2）
- [x] **B11** Node+TS + SQLite + Prisma 實作 PDF 三表（Project / Project_Task / System_Reminder）
- [x] **B12** 前端改接 API（取代 localStorage）— B12a 後端對等 / B12b 前端接線

- [x] ARCH_PLAN phase-6-b12b-frontend-api: 前端純 API 接線 —
  新增 `src/lib/apiClient.ts`（`fetch` 包裝全端點，相對 `/api`，dev 由 Vite proxy 轉 :5181）；
  `vite.config.ts` 加 `server.proxy '/api' → http://localhost:5181`；
  `App.tsx` 改 async：啟動 `getProjects()` 載入（loading/error 狀態），各 BoardAction 改呼叫 apiClient 後 `refresh()`；
  看板資料不再進 localStorage（改 API 為單一真實來源），`Store`/`PersistedState` 改只存 UI 偏好（reminderLeadDays / leadTimeParams）；
  `BoardActions` 的 stage 操作改以 stageName 定位（對應後端）。今日焦點/通知仍由前端依 projects 計算。
  測試新增 `tests/apiClient.test.ts`（stub fetch 驗 URL/method/body），更新 store.test。幾何：apiClient 全為單行 arrow 守約束。
- [x] **B13** Server 端週報（exceljs）　- [x] **B14** 認證/多人

- [x] ARCH_PLAN phase-6-b14-auth: 本地帳密認證（團隊共用看板）—
  Prisma 加 `User`(username unique, password_hash)。`src/server/auth.ts` 用 node:crypto scrypt 加鹽雜湊 + timingSafeEqual（純函式可測）。
  `userRepo.ts`（介面 + memory 實作）、`repo.prisma.ts` 加 `createPrismaUserRepo`。
  `authRoutes.ts`：POST /api/auth/register|login|logout、GET /api/auth/me，簽章 httpOnly cookie；
  全域 preHandler 守衛 `/api/*`（放行 /api/auth、/api/health）未登入回 401。
  `buildApp(repo, opts)` 新增可選 auth（不傳則維持無認證，既有測試不變）；`index.ts` 注入 prisma userRepo + AUTH_SECRET。
  前端 `Login.tsx` 登入閘 + apiClient 認證函式 + Sidebar 登出；App 啟動先 `me()` 決定顯示登入或看板。
  測試 `tests/auth.test.ts`（hash/verify 純函式 + inject 驗 401/登入/帶 cookie 放行）。幾何：handler 抽小函式守 depth≤4。

- [x] ARCH_PLAN phase-6-b13-server-report: 週報移到後端 —
  `src/server/report.ts` `buildReportBuffer(repo)`：listProjects → 重用 `src/lib/exportExcel` 的 buildReportRows/buildWorkbook → writeBuffer；
  `app.ts` 加 `GET /api/report/weekly`（回 xlsx Buffer + Content-Disposition）。
  前端 `App.exportExcel` 改呼叫 `apiClient.downloadWeeklyReport()`（fetch blob 下載），移除 `src/lib/exportExcel.downloadWeeklyReport`（DOM 版）；
  App 不再 import exportExcel → **exceljs 完全移出前端 bundle**（變純後端依賴）。
  測試：server.test 加 report 端點（驗 200 + xlsx content-type + 非空）。幾何：report/handler 為小函式守 depth≤4。

- [x] ARCH_PLAN phase-6-b12a-api-parity: 後端補齊 CRUD 對等端點以支援純 API 前端 —
  `ProjectRepo` 新增 renameProject/deleteProject、addStage/renameStage/deleteStage（以 stageName 定位）、
  addTask/deleteTask、patchTask 擴充 name。memory repo 改「state + module 函式」模式（避免 factory 物件區塊 >60 行），
  重用 `src/lib/projects` reducer（stageName→index 轉換）；prisma repo 以 updateMany/deleteMany/create 對 stageName 操作。
  `app.ts` 新增路由：PATCH/DELETE /api/projects/:pid、POST/PATCH/DELETE /api/projects/:pid/stages、
  POST /api/projects/:pid/tasks、DELETE /api/projects/:pid/tasks/:tid。測試擴充 server.test。幾何：handler 抽 module 函式守 depth≤4。

- [x] ARCH_PLAN phase-6-backend: 後端置於 `src/server/`（受治理閘口管轄），採 Fastify + Prisma(6) + SQLite。
  `prisma/schema.prisma` 定義 PDF 三表（snake_case @map）。可注入 `ProjectRepo` 介面：
  `repo.memory.ts`（測試/fallback）、`repo.prisma.ts`（production，module-level 函式避免 factory 巢深）。
  `app.ts` `buildApp(repo)` 路由：GET/POST /api/projects、PATCH /api/projects/:pid/tasks/:tid（狀態轉 done/received 補 completionDate 並 upsert System_Reminder）、GET /api/reminders；
  `index.ts` 接 PrismaClient 啟動。提醒觸發重用 `src/lib/reminders.computeTriggerDate`。
  測試 `tests/server.test.ts` 以 `app.inject()` + memory repo（免 DB、確定性）。幾何：route handler 抽成 module 函式守 depth≤4。

### Phase 7 — 部署與 CI（P2）
- [/] **B15** 部署 + agent-core CI 閘口上線 — B15a 單一來源 prod 伺服器（本機可逆）/ B15b 對外部署(待環境決策)

- [x] ARCH_PLAN phase-7-b15a-single-origin: 讓 Fastify 同時serve 編譯後 SPA 達單一來源 —
  新增 `src/server/static.ts` `registerStatic(app, dir)`：以 `@fastify/static`(wildcard:false) serve `dist/`，
  並設 notFound fallback（非 `/api` → 回 `index.html` 供 SPA；`/api/*` 未命中 → 404 JSON）。
  `index.ts` 於 `dist/` 存在時註冊；新增 `start` script。dev 仍用 Vite proxy，prod 為單進程 `:5181`。
  測試 `tests/static.test.ts`（暫存目錄放 index.html，驗 GET / 回 SPA、未知 /api 回 404）。幾何：小函式守 depth≤4。
  > B15b（對外部署目標）與 B14（認證）待你決策，不自行執行。

> **PM → Architect 交接**：`next_role: Architect`。下一步請 Architect 凍結 `Task` / `Reminder` 型別簽名（Phase 3 風險首位），產出 `shared/architect_out.json`。
