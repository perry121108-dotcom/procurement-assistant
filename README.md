# 採購專案管理隨身助理 (Procurement Project Assistant)

跨專案採購進度看板：即時追蹤合規/行銷任務、狀態變更自動產生「防呆追蹤提醒」、一鍵由現況匯出 Excel 週報。
全端 TypeScript，全程在 `unified-agent-spec-core` 的五道治理鐵閘下開發（每個 commit 皆 `agent-core check` 綠燈）。

## 技術棧
- **前端**：React 18 + Vite 5 + TypeScript(strict) + Tailwind 3（桌面專用，min-width 1280px）
- **後端**：Fastify 5 + Prisma 6 + SQLite（PDF §三 三表：`project / project_task / system_reminder`）
- **共用**：`src/lib/` 純函式（提醒引擎 / 日期 / 統計 / 週報列）同時被前端與後端引用
- **測試**：Vitest（96 案，`app.inject()` + 記憶體 repo，免 DB 確定性）

## 快速開始

```bash
npm install            # 安裝（postinstall 會自動 prisma generate）
# 本機需一個 PostgreSQL，並在 .env 設：DATABASE_URL="postgresql://user:pass@localhost:5432/procurement"
npm run db:push        # 依 schema 建立資料表（PostgreSQL）
npx tsx scripts/seed-db.ts   # （選用）灌入示範看板資料
```

> 資料庫為 **PostgreSQL**（雲端部署需持久 DB）。本機開發請備一個本地 Postgres 並設 `DATABASE_URL`。

### 開發模式（前後端分離，Vite proxy）
```bash
npm run server         # 後端 API → http://localhost:5181
npm run dev            # 前端 → http://localhost:5180（/api 經 proxy 轉 5181）
```

### 正式模式（單一進程、單一來源）
```bash
npm run build          # tsc 型別檢查 + vite build → dist/
npm start              # Fastify 同時 serve dist/ 與 /api → http://localhost:5181
```

## 常用指令
| 指令 | 作用 |
|---|---|
| `npm run build` | `tsc --noEmit` + `vite build` |
| `npm test` | Vitest 全套 |
| `npm run server` / `npm start` | 啟動後端（start 在 dist 存在時兼 serve SPA） |
| `npm run db:migrate` / `db:generate` | Prisma 遷移 / 產生 client |

## API
| 方法 | 路徑 | 說明 |
|---|---|---|
| GET | `/api/projects` | 看板（巢狀專案→階段→任務） |
| POST | `/api/projects` | 新增專案 |
| PATCH/DELETE | `/api/projects/:pid` | 專案改名 / 刪除 |
| POST/PATCH/DELETE | `/api/projects/:pid/stages` | 新增/改名/刪除階段（依 stageName） |
| POST | `/api/projects/:pid/tasks` | 新增任務 |
| PATCH/DELETE | `/api/projects/:pid/tasks/:tid` | 任務狀態/備註/改名 / 刪除（狀態完成→自動產生提醒） |
| GET | `/api/reminders` | System_Reminder 清單 |
| GET | `/api/report/weekly` | 由 DB 產生 `.xlsx` 週報（逾期列淺紅） |

## 防呆提醒邏輯（PDF §四）
`Trigger Date = Completion Date + Lead Time Days`。任務狀態轉為「已完成/已收到」時自動補完成日，
並寫入 `System_Reminder`；前端「今日待辦焦點」= 待追蹤 ∪ 逾期 ∪ 即將到期（提醒天數可調）。

## 專案結構
```
src/
  lib/        純函式：reminders / dates / stats / focus / search / exportExcel(builders) / projects / store / apiClient
  data/       status 註冊表 + seed 種子 + leadtime 預設
  components/ StatusPill / StatusSelect / RemarksCell / InlineText / Sidebar / TopBar / Toast / AddProjectModal
  views/      Dashboard(+board) / CalendarView / LeadTimeView
  server/     Fastify app + repo(memory/prisma) + triggers + report + static（單一來源）
  App.tsx     狀態編排（async 載入 API、BoardActions）
tests/        Vitest（lib 純函式 + API inject + static）
prisma/       schema + migrations（三表）
```

## 治理（unified-agent-spec-core）
每次 `src/`/`tests/` 變更前於 `TASK.md` 寫 `- [x] ARCH_PLAN`；提交前以
`node scripts/gen-evidence.mjs` 產生測試證據 + shadow token，再跑 `agent-core check`（五閘全綠才提交）。
詳見 `TASK.md` / `WORKLOG.md` / `PROJECT_RULES.md`。

## 部署 (Deployment)

容器化：`Dockerfile` 為多階段建置（安裝 → `prisma generate` → `vite build` →
runtime），啟動時 `prisma migrate deploy` 後 `npm start`（單一進程serve SPA + API）。

平台環境變數（env）契約：
| 變數 | 說明 |
|---|---|
| `PORT` | 監聽埠（平台通常自動注入；預設 5181） |
| `DATABASE_URL` | SQLite 路徑，**指向持久磁碟**才不會掉資料，例：`file:/data/app.db` |
| `AUTH_SECRET` | session cookie 簽章密鑰（**正式環境必設**強隨機值） |

平台選擇與資料持久性：
- **保留 SQLite**：需平台提供「持久磁碟 / Volume」（Fly.io 免費、Railway 有 Volume）→ 把 `DATABASE_URL` 指到 volume 路徑。
- **無持久磁碟的免費方案（如 Render free）**：SQLite 會在重啟時清空 → 改用 **managed Postgres**（Prisma `provider` 改 `postgresql`，本地 dev 亦同）。

本機以 Docker 測試：
```bash
docker build -t procurement .
docker run -p 5181:5181 -e AUTH_SECRET=$(openssl rand -hex 32) -e DATABASE_URL="file:/data/app.db" -v procurement-data:/data procurement
```

## 路線圖
- ✅ 前端三畫面、防呆提醒引擎、localStorage→API、真實 XLSX、資料化行事曆、完整 CRUD、搜尋/通知
- ✅ 後端三表、server 週報、單一來源 prod 伺服器、**B14 帳密認證**
- ✅ 容器化部署設定（Dockerfile）
- ✅ **B15b 對外部署設定**：PostgreSQL + `render.yaml` Blueprint（Render free Postgres + Docker web service）
