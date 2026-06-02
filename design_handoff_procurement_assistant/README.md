# Handoff: 採購專案管理隨身助理 (Procurement Project Assistant)

## Overview
A desktop web application for procurement professionals managing multiple appliance/hardware
development projects. It replaces an error-prone Excel workflow with a single live board:
the user tracks rigorous compliance/marketing tasks across projects, updates status and
remarks inline each week, sees a "today's focus" list of items needing follow-up, and exports
a clean weekly report (.xls) generated from the current board state.

Three views: **Project Dashboard** (the core tracking board), **Unified Calendar**
(cross-project milestones), and **Lead Time Configuration** (standard durations per stage).

---

## About the Design Files
The files in this bundle are **design references created in HTML/React + Babel + the Tailwind
CDN** — a working prototype demonstrating the intended look and behavior. They are **not
production code to ship directly**: JSX is transpiled in-browser by Babel, styling comes from
the Tailwind Play CDN, and there is no build step, routing, persistence, or backend.

The task is to **recreate these designs in your target codebase** using its established
framework and patterns (React + a real Tailwind build, Vue, etc.). If no environment exists
yet, scaffold a standard React + Vite + Tailwind project and implement the designs there.
State (projects/tasks) is held in memory in the prototype — wire it to your real data layer.

## Fidelity
**High-fidelity (hifi).** Final colors, typography, spacing, component styling, and
interactions are all specified below and present in the prototype. Recreate the UI faithfully,
then swap the in-memory data for your API and the Tailwind CDN for a compiled Tailwind setup.

---

## Layout (App Shell)
- Target: **desktop only, min-width 1280px**. No mobile breakpoints.
- Full-viewport flex row, `height: 100vh`, `overflow: hidden`, page background `#f1f5f9` (slate-100).
- **Left Sidebar** — fixed width **244px**, white, right border `1px #e2e8f0`. Vertical flex:
  brand lockup (top) → nav items → spacer (`margin-top:auto`) → week-cycle card + user chip (bottom).
- **Main column** — `flex: 1`, min-width 0, vertical flex.
  - **Top Action Bar** — sticky top, white 85% + backdrop-blur, bottom border, `padding: 14px 28px`.
  - **Scroll area** — `flex: 1; overflow-y: auto; padding: 20px 28px`. Holds the active view.

> Note: the prototype's `app.jsx` has two inline `width` overrides (940px / 250px) left from a
> direct-manipulation edit. Ignore them — the intended layout is fluid: main content fills
> available width, the Daily Focus rail is a fixed 300px column.

---

## Screens / Views

### 1. Project Dashboard (專案進度儀表板) — default
Two-column flex (`gap: 20px`):
- **Left (fluid)**: a row of 4 stat cards, then the tracking table.
- **Right (300px, can be toggled off)**: the Daily Focus panel, `position: sticky; top: 0`.

**Stat cards** — 4-up grid, `gap: 12px`. Each: white, `border-radius: 16px`, `padding: 16px`,
ring `1px #e2e8f0`. Label row = colored 6px dot + 11.5px semibold slate-400 label; big number
26px bold slate-800 with a small unit; 11px slate-400 note. Cards: 進行中專案 (blue dot
`#2563eb`), 已完成任務 (emerald `#10b981`, shows `done/total` + completion %), 執行中任務
(amber `#f59e0b`), 待追蹤 (rose `#f43f5e`).

**Tracking Table (跨專案任務追蹤表)** — the core component. White card, `border-radius: 16px`,
ring `1px #e2e8f0`, overflow hidden. Header bar: title + "{n} 專案" pill + hint text
"雙擊備註欄即可更新本週狀態". Table is `border-collapse`, columns:

| Col | Width | Content |
|---|---|---|
| 專案 (Project) | 52px | **rowspan = total tasks in project**. Vertical spine: brand-tag pill, project name in `writing-mode: vertical-rl; text-orientation: upright`, project code (vertical, mono). Cell bg = `accent + 0d` (5% alpha), `border-left: 3px solid accent`. Inner content `position: sticky; top: 60px`. |
| 階段 (Stage) | 150px | **rowspan = tasks in stage**. bg `slate-50/40`, right border. "STAGE {n}" (10px bold slate-300), stage name (13px bold slate-700), "{n} 任務" pill (white, ring, `white-space: nowrap`). Sticky top:60px. |
| 任務項目 (Task) | fluid | 1px slate-300 dot + 13.5px medium slate-700 task name. |
| 狀態 (Status) | 136px | **StatusSelect** dropdown (see Components). |
| 備註 / 本週更新 (Remarks) | 34% | **RemarksCell**, double-click to edit (see Components). |

Row hover tints task/status/remark cells `slate-50/60`. A highlighted row (jump target) tints
them `rose-50` for ~2.2s. All inner row borders `1px #f1f5f9`.

### 2. Unified Calendar (整合型行事曆)
White card. Header: month title "2026 年 6 月" + legend (blue=趣氪/開飲機, violet=聲寶/微波爐).
Weekday header row (日一二三四五六; 日/六 in rose-400) on `slate-50/60`. 7-col month grid built
from real `Date` math; each cell `min-height: 104px`, borders `1px #f1f5f9`. Day number in a
24px circle (filled with accent for "today" = the 2nd). Events are colored chips
(`border-radius: 6px`, white text, 10.5px semibold, truncated) keyed by ISO date.

### 3. Lead Time Configuration (時效參數設定)
Max-width 768px, stacked cards.
- **Params card**: row per stage type (label + English sub), each with a stepper: `−` button,
  a 80px readout box (`slate-50`, ring) showing "{n} 天", `+` button. Defaults: 內部初審 3,
  EMC 14, 安規 21, CDF 5, 色彩計畫 10, 外包裝 12, 通路規劃 7.
- **Reminder card**: segmented buttons 1/2/3/5 天 (selected = accent fill). Default 2.
- Footer: 還原預設 (ghost) + 儲存設定 (accent fill) → triggers toast.

---

## Components

### StatusSelect (interactive dropdown)
Trigger = a **StatusPill** with a caret. Click toggles a floating menu (`border-radius: 12px`,
white, `shadow-xl`, ring `1px rgba(15,23,42,.1)`, appears with a 120ms `pop` animation). Each
option = colored dot + label + check on the selected one. Closes on outside-click. Selecting
calls `onChange(statusKey)`.

**StatusPill**: rounded-full chip, `padding: 4px 10px`, 12.5px semibold, leading colored dot.
Five statuses (key → label → tone):

| key | label | tone | text | bg | ring | dot |
|---|---|---|---|---|---|---|
| `received` | 已收到 | emerald | `#047857` | `#ecfdf5` | `#a7f3d0` | `#10b981` |
| `done` | 已完成 | emerald | `#047857` | `#ecfdf5` | `#a7f3d0` | `#10b981` |
| `active` | 執行中 | amber | `#b45309` | `#fffbeb` | `#fde68a` | `#f59e0b` |
| `followup` | 待追蹤 | rose | `#be123c` | `#fff1f2` | `#fecdd3` | `#f43f5e` |
| `notstarted` | 未開始 | slate | `#475569` | `#f8fafc` | `#e2e8f0` | `#94a3b8` |

Pill ring is an `inset 0 0 0 1px {ring}` box-shadow. Dropdown order:
notstarted → active → received → done → followup.

### RemarksCell (double-click to edit)
- **Display**: text (`white-space: pre-wrap`, 13px slate-600) or placeholder "雙擊新增備註…"
  (slate-300 italic) when empty. Hover shows `rose/blue` ring + a pencil icon. Cursor: text.
- **Editing** (on `dblclick`): auto-growing `<textarea>`, blue border + `0 0 0 3px rgba(37,99,235,.12)`
  ring, `slate-50` tint. **Cmd/Ctrl+Enter** or **blur** commits `onChange(trimmed)`; **Esc** cancels.

### Sidebar
Brand lockup: 36px rounded-xl accent tile with a layers SVG + "採購助理 / Procurement Suite".
Nav items (icon + 13.5px label + 10px English sub); active item = accent fill, white text,
shadow; inactive = slate-600, hover `slate-100`. Bottom: week-cycle card ("W23 · 6/1 – 6/7",
green "自動同步中" dot) + user chip (avatar "陳", 陳采購 / 產品開發部).

### Top Action Bar
Title "採購專案管理隨身助理" (19px bold) + subtitle. Right cluster: search input (expands on
focus, blue ring), bell button with rose unread dot, divider, **新增採購專案** (accent fill,
plus icon) → opens AddProjectModal, **匯出本週週報 .xlsx** (emerald `#059669` fill) → exportExcel.

### Daily Focus (今日待辦焦點)
White card. Header: rose gradient strip, alert-triangle icon, "今日待辦焦點 / Daily Focus ·
待追蹤任務", count badge (rose fill). Body: one row per task whose status === `followup` —
rose dot, task name, "{tag}·{project} / {stage}" subline, rose remark text. Clicking a row
calls `onJump(taskId)` → switches to dashboard and highlights that row. Empty state:
"目前沒有待追蹤項目 🎉".

### AddProjectModal
Fixed overlay `slate-900/40` + backdrop-blur (fades in). Dialog: 440px white card, 24px pad,
`pop` animation. Fields: 專案名稱 (required, autofocus), 品牌標籤, 專案編號 (2-col). 取消 (ghost)
/ 建立專案 (blue). On submit creates a project seeded with a 2-stage template and shows a toast.

### Toast
Fixed bottom-center, `slate-900` pill, white text, green check icon, auto-dismiss after 2600ms.

---

## Interactions & Behavior
- **Inline status update**: StatusSelect → `setStatus(projectId, taskId, statusKey)` (immutable map update).
- **Inline remark update**: RemarksCell dblclick → edit → commit `setRemark(projectId, taskId, text)`.
- **Jump-to-task**: Daily Focus row → `setView('dashboard')` + `setHighlight(taskId)`; clears after 2.2s.
- **Add project**: modal → `createProject({name, tag, code})` appends to `projects`, returns to dashboard, toast.
- **Export**: `exportExcel()` flattens all projects→stages→tasks into rows
  `[品牌, 專案, 專案編號, 階段, 任務項目, 狀態, 備註]`, builds an Excel-namespaced HTML table,
  downloads as `採購週報_W23_2026-06-07.xls` (UTF-8 BOM, `application/vnd.ms-excel`). **Replace
  with a real XLSX library (e.g. SheetJS/exceljs) + server report in production.**
- **Lead Time save** → toast only (no persistence in prototype).
- **Animations**: `pop` (opacity + 4px translateY + scale .98, ~120–180ms ease-out) on menus/
  modal/toast; `fade` on overlay. Respect `prefers-reduced-motion` in production.

## State Management
In-memory React state in `<App>`:
- `projects` — array of `{ id, name, tag, owner, code, accent, stages: [{ name, tasks: [{ id, name, status, remark }] }] }`. See `data.js` for the shape and seed data.
- `view` — `'dashboard' | 'calendar' | 'config'`.
- `toast` — string | "".
- `modal` — boolean (AddProjectModal open).
- `highlight` — taskId | null (row highlight).
- Tweaks (via `useTweaks`): `accent`, `fontKey`, `compact`, `showFocus` — see Design Tokens.

In production, lift `projects` to your store/API. Status and remark edits should PATCH the
backend; the weekly report should be generated server-side or via a real spreadsheet library.

---

## Design Tokens

**Brand / accent** (default `#2563eb`; selectable: `#2563eb`, `#0f766e`, `#7c3aed`, `#0891b2`, `#475569`).
Project accents: P1 `#2563eb`, P2 `#7c3aed`, new projects `#0891b2`.

**Neutrals (slate scale)**: page bg `#f1f5f9`; surfaces `#ffffff`; borders `#e2e8f0` / `#f1f5f9`;
text `#1e293b`/`#334155`/`#475569` (700/600/slate); muted `#94a3b8`/`#cbd5e1`; placeholder `#cbd5e1`.

**Status colors**: see the StatusPill table above (emerald / amber / rose / slate sets).
Success button green `#059669` (hover `#047857`).

**Typography**: `Noto Sans TC` (400/500/600/700/900) primary; optional `Noto Serif TC` and
`IBM Plex Sans` (offered as a font Tweak). Sizes used: 26 (stat number), 19 (page title),
17 (modal/section title), 15 (card title), 13.5 (task/nav label), 13 (body/remark), 12.5 (pill),
12/11.5/11/10.5/10 (subtext, labels, captions). Weights: 400/500/600/700/900.

**Radius**: pill = `9999px`; chips/inputs/buttons = 8px (`rounded-lg`); cards = 16px (`rounded-2xl`);
menus/modal = 12–16px; brand tile = 12px.

**Shadow**: cards `0 1px 2px rgba(0,0,0,.05)` (`shadow-sm`); menu `shadow-xl`; modal/toast `shadow-2xl`;
remark focus `0 0 0 3px rgba(37,99,235,.12)`; focus ring `0 0 0 4px rgba(37,99,235,.10)`.

**Spacing**: card padding 16px; view padding 20px 28px; common gaps 12/16/20px. Compact density
tweak reduces table cell vertical padding to 5px.

**Tweaks** (prototype-only personalization, safe to drop or keep): `accent` (5 swatches),
`fontKey` (3 fonts), `compact` (boolean density), `showFocus` (boolean, show/hide Daily Focus rail).

---

## Assets
- **Icons**: all inline stroked SVG (no icon library) — dashboard, calendar, settings (gear),
  plus, excel (x-in-box), bell, search, layers (brand), alert-triangle, pencil, check, chevron.
  Map these to your icon set (e.g. lucide-react) in production.
- **Fonts**: Google Fonts — Noto Sans TC, Noto Serif TC, IBM Plex Sans. Self-host in production.
- **No raster images or logos.** Brand mark is an SVG layers glyph.

## Files (in this bundle)
- `採購專案管理助理.html` — entry point: fonts, Tailwind CDN, React/Babel, script order, global CSS (keyframes, scrollbar, `.compact`).
- `data.js` — `STATUS`, `STATUS_ORDER`, `TONE` registries + `INITIAL_PROJECTS` seed data.
- `components.jsx` — `StatusPill`, `StatusSelect`, `RemarksCell`, `Icon` set.
- `views.jsx` — `Sidebar`, `TopBar`, `projectStats` helper.
- `board.jsx` — `DailyFocus`, `StatCards`, `TrackingTable` (rowspan logic lives here).
- `extras.jsx` — `CalendarView`, `LeadTimeView`.
- `app.jsx` — `App` (state, handlers, exportExcel), `AddProjectModal`, `Toast`, Tweaks panel.
- `tweaks-panel.jsx` — prototype Tweaks shell (personalization controls; not needed in production).

> Cross-file sharing in the prototype is done via `window` globals + bare references because each
> `<script type="text/babel">` is transpiled separately. In a real build, convert these to proper
> ES module imports/exports.
