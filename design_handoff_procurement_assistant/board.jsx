// ---- Procurement Assistant: tracking board + secondary views ----
const { useState: useStateB } = React;
const IconB = window.Icon;
const STATUSB = window.STATUS;

// ---------------------------------------------------------------------------
// Daily Focus card — surfaces all [待追蹤] tasks
function DailyFocus({ projects, onJump }) {
  const items = [];
  projects.forEach((p) => p.stages.forEach((s) => s.tasks.forEach((t) => {
    if (t.status === "followup") items.push({ project: p.name, tag: p.tag, stage: s.name, task: t });
  })));

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
      <div className="flex items-center gap-2.5 border-b border-rose-100 bg-gradient-to-r from-rose-50 to-white px-4 py-3">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-rose-500/10 text-rose-500">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 9v4m0 4h.01M10.3 3.86l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.14l-8-14a2 2 0 0 0-3.4 0z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <div className="leading-tight">
          <div className="text-[13.5px] font-bold text-slate-800">今日待辦焦點</div>
          <div className="text-[10.5px] font-medium text-slate-400">Daily Focus · 待追蹤任務</div>
        </div>
        <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">{items.length}</span>
      </div>
      <div className="divide-y divide-slate-100">
        {items.length === 0 &&
        <div className="px-4 py-5 text-center text-[12.5px] text-slate-400">目前沒有待追蹤項目 🎉</div>
        }
        {items.map((it, i) =>
        <button
          key={i}
          onClick={() => onJump && onJump(it.task.id)}
          className="flex w-full items-start gap-2.5 px-4 py-2.5 text-left transition hover:bg-rose-50/50">
          
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500"></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-slate-700">{it.task.name}</span>
              <span className="mt-0.5 block truncate text-[11px] text-slate-400">{it.tag}·{it.project} / {it.stage}</span>
              {it.task.remark && <span className="mt-1 block text-[11.5px] leading-snug text-rose-600/90">{it.task.remark}</span>}
            </span>
          </button>
        )}
      </div>
    </div>);

}

// ---------------------------------------------------------------------------
// Stat cards
function StatCards({ projects }) {
  let total = 0,done = 0,active = 0,follow = 0;
  projects.forEach((p) => {
    const s = window.projectStats(p);
    total += s.total;done += s.done;active += s.active;follow += s.follow;
  });
  const cards = [
  { label: "進行中專案", value: projects.length, unit: "案", dot: "#2563eb", note: "Active projects" },
  { label: "已完成任務", value: done, unit: "/ " + total, dot: "#10b981", note: Math.round(done / total * 100) + "% 完成率" },
  { label: "執行中任務", value: active, unit: "項", dot: "#f59e0b", note: "In progress" },
  { label: "待追蹤", value: follow, unit: "項", dot: "#f43f5e", note: "需今日處理" }];

  return (
    <div className="grid grid-cols-4 gap-3">
      {cards.map((c, i) =>
      <div key={i} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
          <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.dot }}></span>{c.label}
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-[26px] font-bold leading-none tracking-tight text-slate-800">{c.value}</span>
            <span className="text-[12px] font-semibold text-slate-400">{c.unit}</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">{c.note}</div>
        </div>
      )}
    </div>);

}

// ---------------------------------------------------------------------------
// TrackingTable — dense multi-project board with rowspan hierarchy
function TrackingTable({ projects, setStatus, setRemark, highlightId }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-bold text-slate-800">跨專案任務追蹤表</h2>
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">{projects.length} 專案</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11.5px] text-slate-400">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M4 12h16M4 6h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          雙擊備註欄即可更新本週狀態
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <th className="w-[52px] border-b border-slate-200 px-2 py-2.5 text-center">專案</th>
              <th className="w-[150px] border-b border-slate-200 px-3 py-2.5">階段</th>
              <th className="border-b border-slate-200 px-3 py-2.5">任務項目</th>
              <th className="w-[136px] border-b border-slate-200 px-3 py-2.5">狀態</th>
              <th className="w-[34%] border-b border-slate-200 px-3 py-2.5">備註 / 本週更新</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p, pi) => {
              const ptotal = p.stages.reduce((a, s) => a + s.tasks.length, 0);
              const st = window.projectStats(p);
              let projRendered = false;
              return p.stages.map((stage, si) =>
              stage.tasks.map((task, ti) => {
                const firstOfProject = !projRendered;projRendered = true;
                const firstOfStage = ti === 0;
                const hl = task.id === highlightId;
                return (
                  <tr key={task.id} className={"group " + (pi > 0 && firstOfProject && si === 0 ? "" : "")}>
                      {firstOfProject &&
                    <td
                      rowSpan={ptotal}
                      className="border-b border-slate-200 p-0 align-top"
                      style={{ background: p.accent + "0d", borderLeft: `3px solid ${p.accent}` }}>
                      
                          <div className="sticky top-[60px] flex flex-col items-center gap-2 px-1 py-4">
                            <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: p.accent }}>{p.tag}</span>
                            <div
                          className="text-[14px] font-bold tracking-wide text-slate-700"
                          style={{ writingMode: "vertical-rl", textOrientation: "upright", letterSpacing: "1px", width: "50px" }}>
                          
                              {p.name}
                            </div>
                            <span className="text-[10px] font-mono text-slate-400" style={{ writingMode: "vertical-rl" }}>{p.code}</span>
                          </div>
                        </td>
                    }

                      {firstOfStage &&
                    <td rowSpan={stage.tasks.length} className="border-b border-r border-slate-100 bg-slate-50/40 px-3 py-2.5 align-top">
                          <div className="sticky top-[60px]">
                            <div className="text-[10px] font-bold text-slate-300">STAGE {si + 1}</div>
                            <div className="mt-0.5 text-[13px] font-bold leading-snug text-slate-700">{stage.name}</div>
                            <div className="mt-1.5 inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-400 ring-1 ring-slate-200">
                              {stage.tasks.length} 任務
                            </div>
                          </div>
                        </td>
                    }

                      <td className={"border-b border-slate-100 px-3 py-2.5 align-top transition " + (hl ? "bg-rose-50" : "group-hover:bg-slate-50/60")}>
                        <div className="flex items-start gap-2">
                          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-slate-300"></span>
                          <span className="text-[13.5px] font-medium leading-snug text-slate-700" style={{ width: "50px" }}>{task.name}</span>
                        </div>
                      </td>

                      <td className={"border-b border-slate-100 px-3 py-2.5 align-top " + (hl ? "bg-rose-50" : "group-hover:bg-slate-50/60")}>
                        <StatusSelect value={task.status} onChange={(v) => setStatus(p.id, task.id, v)} />
                      </td>

                      <td className={"border-b border-slate-100 px-2 py-2 align-top " + (hl ? "bg-rose-50" : "group-hover:bg-slate-50/60")}>
                        <RemarksCell value={task.remark} onChange={(v) => setRemark(p.id, task.id, v)} />
                      </td>
                    </tr>);

              })
              );
            })}
          </tbody>
        </table>
      </div>
    </div>);

}

Object.assign(window, { DailyFocus, StatCards, TrackingTable });