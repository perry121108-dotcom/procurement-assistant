# WORKLOG

## 2026-06-02T13:12:19.643Z — Builder: 採購助理 — Phase 6 B11（Fastify+Prisma 後端：三表 schema + CRUD API + 提醒觸發）

- **角色**：Builder
- next_role: Tester
- 所有 System Prompt 外置於 `prompts/` 目錄（agent-core 鐵律）。
- prompts_directory_path: prompts
- 交付：React + Vite + TS + Tailwind；純函式邏輯置於 `src/lib/` 並以 vitest 覆蓋。
- 自測：tsc --noEmit / vite build / vitest 全部 exit=0；80 案全綠（per-case ✓ == declared 80）。

### `<Execution_Evidence>`

```
$ npx tsc --noEmit
TSC_EXIT=0  (zero type diagnostics)

$ npx vite build
[vite v5.4.21] 51 modules transformed; emitted dist/ (index 174.44 kB) — VITE_EXIT=0

$ npx vitest run --reporter=verbose
RUN  v1.6.1 D:/採購助理

 ✓ tests/dates.test.ts > addDays > adds within a month
 ✓ tests/dates.test.ts > addDays > rolls across a year boundary
 ✓ tests/dates.test.ts > addDays > subtracts with a negative offset
 ✓ tests/dates.test.ts > diffDays > is positive when a is later than b
 ✓ tests/dates.test.ts > diffDays > is zero for equal dates
 ✓ tests/dates.test.ts > diffDays > is negative when a is earlier than b
 ✓ tests/dates.test.ts > isValidDate > accepts a real date
 ✓ tests/dates.test.ts > isValidDate > rejects a non-ISO format
 ✓ tests/dates.test.ts > isValidDate > rejects an impossible day
 ✓ tests/focus.test.ts > buildDailyFocus > includes followup, overdue and dueSoon but not upcoming
 ✓ tests/focus.test.ts > buildDailyFocus > orders overdue before dueSoon before followup
 ✓ tests/focus.test.ts > buildDailyFocus > is empty when nothing is pending
 ✓ tests/focus.test.ts > buildDailyFocus dedup > keeps the higher-priority reason for a task that is both followup and overdue
 ✓ tests/reminders.test.ts > computeTriggerDate > is completion date plus lead days
 ✓ tests/reminders.test.ts > classifyReminder > flags a past trigger as overdue
 ✓ tests/reminders.test.ts > classifyReminder > flags today as dueSoon
 ✓ tests/reminders.test.ts > classifyReminder > flags within the lead window as dueSoon
 ✓ tests/reminders.test.ts > classifyReminder > flags beyond the window as upcoming
 ✓ tests/reminders.test.ts > buildReminders > excludes tasks without dates
 ✓ tests/reminders.test.ts > buildReminders > sorts by trigger date ascending
 ✓ tests/reminders.test.ts > buildReminders > computes daysUntil and class
 ✓ tests/calendar.test.ts > buildMonthCells > pads leading blanks to the first weekday (June 2026 starts Monday)
 ✓ tests/calendar.test.ts > buildMonthCells > produces a grid whose length is a multiple of 7
 ✓ tests/calendar.test.ts > buildMonthCells > contains all 30 days of June
 ✓ tests/calendar.test.ts > buildMonthCells > handles February of a leap year (29 days)
 ✓ tests/calendar.test.ts > isoDateKey > zero-pads month and day
 ✓ tests/calendar.test.ts > isoDateKey > keeps two-digit days intact
 ✓ tests/calendar.test.ts > tasksToEvents > keys events by trigger date and skips undated tasks
 ✓ tests/calendar.test.ts > tasksToEvents > colours overdue events red and others with the project accent
 ✓ tests/stats.test.ts > projectStats > counts the seeded P1 board correctly
 ✓ tests/stats.test.ts > projectStats > counts the seeded P2 board correctly
 ✓ tests/stats.test.ts > projectStats > treats both received and done as completed
 ✓ tests/stats.test.ts > projectStats > returns zero pct for an empty project
 ✓ tests/stats.test.ts > aggregateStats > sums counters across all projects
 ✓ tests/stats.test.ts > aggregateStats > computes a whole-portfolio completion percentage
 ✓ tests/stats.test.ts > aggregateStats > is zero-safe with no projects
 ✓ tests/notifications.test.ts > buildNotifications > surfaces overdue and dueSoon but not upcoming reminders
 ✓ tests/notifications.test.ts > buildNotifications > includes an overdue alert
 ✓ tests/notifications.test.ts > buildNotifications > widens with a larger reminder window
 ✓ tests/store.test.ts > serialize / deserialize > round-trips a persisted state
 ✓ tests/store.test.ts > serialize / deserialize > round-trips lead-time params
 ✓ tests/store.test.ts > serialize / deserialize > returns null on malformed JSON
 ✓ tests/store.test.ts > serialize / deserialize > returns null on a version mismatch
 ✓ tests/store.test.ts > serialize / deserialize > defaults reminderLeadDays when the field is missing
 ✓ tests/search.test.ts > filterBoard > returns every project for an empty query
 ✓ tests/search.test.ts > filterBoard > keeps a whole project when it matches by tag
 ✓ tests/search.test.ts > filterBoard > narrows to only matching tasks when the project itself does not match
 ✓ tests/search.test.ts > filterBoard > matches against remark text and is case-insensitive
 ✓ tests/search.test.ts > filterBoard > returns an empty list when nothing matches
 ✓ tests/crud.test.ts > task CRUD > renames a task
 ✓ tests/crud.test.ts > task CRUD > deletes a task
 ✓ tests/crud.test.ts > task CRUD > adds a task to a stage with a fresh id
 ✓ tests/crud.test.ts > task CRUD > does not mutate the original on delete
 ✓ tests/crud.test.ts > stage & project CRUD > renames a stage by index
 ✓ tests/crud.test.ts > stage & project CRUD > deletes a stage by index
 ✓ tests/crud.test.ts > stage & project CRUD > appends a stage seeded with one task
 ✓ tests/crud.test.ts > stage & project CRUD > renames a project
 ✓ tests/crud.test.ts > stage & project CRUD > deletes a project
 ✓ tests/projects.test.ts > setTaskStatus > updates the targeted task status
 ✓ tests/projects.test.ts > setTaskStatus > stamps completionDate=today when completing an undated task
 ✓ tests/projects.test.ts > setTaskStatus > does not overwrite an existing completionDate
 ✓ tests/projects.test.ts > setTaskStatus > does not mutate the original projects array
 ✓ tests/projects.test.ts > setTaskStatus > leaves other projects untouched by identity
 ✓ tests/projects.test.ts > remark / completion date / lead time setters > updates the targeted task remark
 ✓ tests/projects.test.ts > remark / completion date / lead time setters > sets a completion date explicitly
 ✓ tests/projects.test.ts > remark / completion date / lead time setters > clamps negative lead time to zero
 ✓ tests/projects.test.ts > makeProject > seeds a new project with the standard stage template
 ✓ tests/projects.test.ts > makeProject > falls back to a default accent colour
 ✓ tests/server.test.ts > GET /api/projects > returns the seeded board
 ✓ tests/server.test.ts > POST /api/projects > creates a project from the body
 ✓ tests/server.test.ts > POST /api/projects > rejects a missing name with 400
 ✓ tests/server.test.ts > PATCH /api/projects/:pid/tasks/:tid > updates a remark
 ✓ tests/server.test.ts > PATCH /api/projects/:pid/tasks/:tid > completing a dated task creates a System_Reminder
 ✓ tests/server.test.ts > PATCH /api/projects/:pid/tasks/:tid > returns 404 for an unknown task
 ✓ tests/exportExcel.test.ts > buildReportRows > emits one row per task (21 tasks)
 ✓ tests/exportExcel.test.ts > buildReportRows > maps status to a Chinese label and carries brand/code
 ✓ tests/exportExcel.test.ts > buildReportRows > fills completion and trigger dates for dated tasks
 ✓ tests/exportExcel.test.ts > buildReportRows > flags overdue tasks
 ✓ tests/exportExcel.test.ts > buildWorkbook > writes a 9-column header row
 ✓ tests/exportExcel.test.ts > buildWorkbook > tints the overdue first task row light-red

 Test Files  12 passed (12)
      Tests  80 passed (80)
   Start at  21:10:17
   Duration  885ms (transform 557ms, setup 1ms, collect 1.22s, tests 406ms, environment 2ms, prepare 3.33s)

shadow_token: 4849243f48a8fccd23e2c7b0f6b5ed2154c8c47cf23bfcb5869804ee4e772e11
```

> Phase 14 shadow_token 綁定當前 HEAD SHA（f49e67ed95f8…）＋分鐘時戳＋8 個變更原始碼檔的 sha256 指紋。
