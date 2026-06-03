# WORKLOG

## 2026-06-03T11:10:05.863Z — Builder: 採購助理 — Phase 6 B12b（前端純 API 接線 + Vite proxy）

- **角色**：Builder
- next_role: Tester
- 所有 System Prompt 外置於 `prompts/` 目錄（agent-core 鐵律）。
- prompts_directory_path: prompts
- 交付：React + Vite + TS + Tailwind；純函式邏輯置於 `src/lib/` 並以 vitest 覆蓋。
- 自測：tsc --noEmit / vite build / vitest 全部 exit=0；91 案全綠（per-case ✓ == declared 91）。

### `<Execution_Evidence>`

```
$ npx tsc --noEmit
TSC_EXIT=0  (zero type diagnostics)

$ npx vite build
[vite v5.4.21] 51 modules transformed; emitted dist/ (index 174.44 kB) — VITE_EXIT=0

$ npx vitest run --reporter=verbose
RUN  v1.6.1 D:/採購助理

 ✓ tests/store.test.ts > serialize / deserialize (UI prefs) > round-trips reminder lead days
 ✓ tests/store.test.ts > serialize / deserialize (UI prefs) > round-trips lead-time params
 ✓ tests/store.test.ts > serialize / deserialize (UI prefs) > returns null on malformed JSON
 ✓ tests/store.test.ts > serialize / deserialize (UI prefs) > returns null on a version mismatch
 ✓ tests/store.test.ts > serialize / deserialize (UI prefs) > defaults reminderLeadDays when missing
 ✓ tests/dates.test.ts > addDays > adds within a month
 ✓ tests/dates.test.ts > addDays > rolls across a year boundary
 ✓ tests/dates.test.ts > addDays > subtracts with a negative offset
 ✓ tests/dates.test.ts > diffDays > is positive when a is later than b
 ✓ tests/dates.test.ts > diffDays > is zero for equal dates
 ✓ tests/dates.test.ts > diffDays > is negative when a is earlier than b
 ✓ tests/dates.test.ts > isValidDate > accepts a real date
 ✓ tests/dates.test.ts > isValidDate > rejects a non-ISO format
 ✓ tests/dates.test.ts > isValidDate > rejects an impossible day
 ✓ tests/reminders.test.ts > computeTriggerDate > is completion date plus lead days
 ✓ tests/reminders.test.ts > classifyReminder > flags a past trigger as overdue
 ✓ tests/reminders.test.ts > classifyReminder > flags today as dueSoon
 ✓ tests/reminders.test.ts > classifyReminder > flags within the lead window as dueSoon
 ✓ tests/reminders.test.ts > classifyReminder > flags beyond the window as upcoming
 ✓ tests/reminders.test.ts > buildReminders > excludes tasks without dates
 ✓ tests/reminders.test.ts > buildReminders > sorts by trigger date ascending
 ✓ tests/reminders.test.ts > buildReminders > computes daysUntil and class
 ✓ tests/apiClient.test.ts > apiClient > getProjects GETs /api/projects
 ✓ tests/apiClient.test.ts > apiClient > patchTask PATCHes the task with a JSON body
 ✓ tests/apiClient.test.ts > apiClient > addTask POSTs the stage name
 ✓ tests/apiClient.test.ts > apiClient > deleteStage URL-encodes the stage name in the query
 ✓ tests/apiClient.test.ts > apiClient > createProject POSTs the input
 ✓ tests/apiClient.test.ts > apiClient > throws on a non-OK response
 ✓ tests/notifications.test.ts > buildNotifications > surfaces overdue and dueSoon but not upcoming reminders
 ✓ tests/notifications.test.ts > buildNotifications > includes an overdue alert
 ✓ tests/notifications.test.ts > buildNotifications > widens with a larger reminder window
 ✓ tests/stats.test.ts > projectStats > counts the seeded P1 board correctly
 ✓ tests/stats.test.ts > projectStats > counts the seeded P2 board correctly
 ✓ tests/stats.test.ts > projectStats > treats both received and done as completed
 ✓ tests/stats.test.ts > projectStats > returns zero pct for an empty project
 ✓ tests/stats.test.ts > aggregateStats > sums counters across all projects
 ✓ tests/stats.test.ts > aggregateStats > computes a whole-portfolio completion percentage
 ✓ tests/stats.test.ts > aggregateStats > is zero-safe with no projects
 ✓ tests/calendar.test.ts > buildMonthCells > pads leading blanks to the first weekday (June 2026 starts Monday)
 ✓ tests/calendar.test.ts > buildMonthCells > produces a grid whose length is a multiple of 7
 ✓ tests/calendar.test.ts > buildMonthCells > contains all 30 days of June
 ✓ tests/calendar.test.ts > buildMonthCells > handles February of a leap year (29 days)
 ✓ tests/calendar.test.ts > isoDateKey > zero-pads month and day
 ✓ tests/calendar.test.ts > isoDateKey > keeps two-digit days intact
 ✓ tests/calendar.test.ts > tasksToEvents > keys events by trigger date and skips undated tasks
 ✓ tests/calendar.test.ts > tasksToEvents > colours overdue events red and others with the project accent
 ✓ tests/focus.test.ts > buildDailyFocus > includes followup, overdue and dueSoon but not upcoming
 ✓ tests/focus.test.ts > buildDailyFocus > orders overdue before dueSoon before followup
 ✓ tests/focus.test.ts > buildDailyFocus > is empty when nothing is pending
 ✓ tests/focus.test.ts > buildDailyFocus dedup > keeps the higher-priority reason for a task that is both followup and overdue
 ✓ tests/search.test.ts > filterBoard > returns every project for an empty query
 ✓ tests/search.test.ts > filterBoard > keeps a whole project when it matches by tag
 ✓ tests/search.test.ts > filterBoard > narrows to only matching tasks when the project itself does not match
 ✓ tests/search.test.ts > filterBoard > matches against remark text and is case-insensitive
 ✓ tests/search.test.ts > filterBoard > returns an empty list when nothing matches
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
 ✓ tests/crud.test.ts > task CRUD > renames a task
 ✓ tests/crud.test.ts > task CRUD > deletes a task
 ✓ tests/crud.test.ts > task CRUD > adds a task to a stage with a fresh id
 ✓ tests/crud.test.ts > task CRUD > does not mutate the original on delete
 ✓ tests/crud.test.ts > stage & project CRUD > renames a stage by index
 ✓ tests/crud.test.ts > stage & project CRUD > deletes a stage by index
 ✓ tests/crud.test.ts > stage & project CRUD > appends a stage seeded with one task
 ✓ tests/crud.test.ts > stage & project CRUD > renames a project
 ✓ tests/crud.test.ts > stage & project CRUD > deletes a project
 ✓ tests/server.test.ts > GET /api/projects > returns the seeded board
 ✓ tests/server.test.ts > POST /api/projects > creates a project from the body
 ✓ tests/server.test.ts > POST /api/projects > rejects a missing name with 400
 ✓ tests/server.test.ts > PATCH /api/projects/:pid/tasks/:tid > updates a remark
 ✓ tests/server.test.ts > PATCH /api/projects/:pid/tasks/:tid > completing a dated task creates a System_Reminder
 ✓ tests/server.test.ts > PATCH /api/projects/:pid/tasks/:tid > returns 404 for an unknown task
 ✓ tests/server.test.ts > PATCH /api/projects/:pid/tasks/:tid > renames a task via name patch
 ✓ tests/server.test.ts > CRUD parity endpoints > renames a project
 ✓ tests/server.test.ts > CRUD parity endpoints > adds a stage then a task into it
 ✓ tests/server.test.ts > CRUD parity endpoints > deletes a stage
 ✓ tests/server.test.ts > CRUD parity endpoints > deletes a project (404 thereafter)
 ✓ tests/exportExcel.test.ts > buildReportRows > emits one row per task (21 tasks)
 ✓ tests/exportExcel.test.ts > buildReportRows > maps status to a Chinese label and carries brand/code
 ✓ tests/exportExcel.test.ts > buildReportRows > fills completion and trigger dates for dated tasks
 ✓ tests/exportExcel.test.ts > buildReportRows > flags overdue tasks
 ✓ tests/exportExcel.test.ts > buildWorkbook > writes a 9-column header row
 ✓ tests/exportExcel.test.ts > buildWorkbook > tints the overdue first task row light-red

 Test Files  13 passed (13)
      Tests  91 passed (91)
   Start at  19:10:04
   Duration  871ms (transform 742ms, setup 1ms, collect 1.29s, tests 437ms, environment 2ms, prepare 3.68s)

shadow_token: c6e25c26dd76a9ab2ab9ed8187261a435b8d44a51aa031a9e8848c52759af891
```

> Phase 14 shadow_token 綁定當前 HEAD SHA（4f3190c54b8f…）＋分鐘時戳＋7 個變更原始碼檔的 sha256 指紋。
