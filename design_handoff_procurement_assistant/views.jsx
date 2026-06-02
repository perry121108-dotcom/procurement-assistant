// ---- Procurement Assistant: views ----
const { useState: useStateV, useMemo } = React;
const IconV = window.Icon;

// ---------------------------------------------------------------------------
// Sidebar
function Sidebar({ view, setView, accent }) {
  const nav = [
  { id: "dashboard", label: "專案進度儀表板", sub: "Project Dashboard", icon: IconV.dashboard },
  { id: "calendar", label: "整合型行事曆", sub: "Unified Calendar", icon: IconV.calendar },
  { id: "config", label: "時效參數設定", sub: "Lead Time Config", icon: IconV.settings }];

  return (
    <aside className="flex w-[244px] shrink-0 flex-col border-r border-slate-200/80 bg-white" style={{ width: "200px" }}>
      <div className="flex items-center gap-2.5 px-5 pt-5 pb-4">
        <div className="grid h-9 w-9 place-items-center rounded-xl text-white shadow-sm" style={{ background: accent }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M3 7l9-4 9 4-9 4-9-4z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" /><path d="M3 7v6l9 4 9-4V7M3 13l9 4" stroke="white" strokeWidth="1.8" strokeLinejoin="round" opacity=".7" /></svg>
        </div>
        <div className="leading-tight">
          <div className="text-[14px] font-bold tracking-tight text-slate-800">採購助理</div>
          <div className="text-[10.5px] font-medium text-slate-400">Procurement Suite</div>
        </div>
      </div>

      <nav className="flex flex-col gap-1 px-3 pt-2">
        <div className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">主選單</div>
        {nav.map((n) => {
          const active = view === n.id;
          return (
            <button
              key={n.id}
              onClick={() => setView(n.id)}
              className={"group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition " + (
              active ? "text-white shadow-sm" : "text-slate-600 hover:bg-slate-100")}
              style={active ? { background: accent } : {}}>
              
              <n.icon width="19" height="19" className={active ? "text-white" : "text-slate-400 group-hover:text-slate-600"} />
              <span className="flex-1 leading-tight">
                <span className="block text-[13.5px] font-semibold">{n.label}</span>
                <span className={"block text-[10px] " + (active ? "text-white/70" : "text-slate-400")}>{n.sub}</span>
              </span>
            </button>);

        })}
      </nav>

      <div className="mt-auto px-4 pb-4">
        <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/70">
          <div className="text-[11px] font-semibold text-slate-500">本週週期</div>
          <div className="mt-0.5 text-[13px] font-bold text-slate-700">W23 · 6/1 – 6/7</div>
          <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> 自動同步中
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2.5 px-1">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-slate-200 text-[12px] font-bold text-slate-500">陳</div>
          <div className="leading-tight">
            <div className="text-[12.5px] font-semibold text-slate-700">陳采購</div>
            <div className="text-[10.5px] text-slate-400">產品開發部</div>
          </div>
        </div>
      </div>
    </aside>);

}

// ---------------------------------------------------------------------------
// TopBar
function TopBar({ onAdd, onExport, accent }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-slate-200/80 bg-white/85 px-7 py-3.5 backdrop-blur" style={{ height: "60px" }}>
      <div className="min-w-0">
        <h1 className="truncate text-[19px] font-bold tracking-tight text-slate-800">採購專案管理隨身助理</h1>
        <p className="text-[11.5px] font-medium text-slate-400">Procurement Project Assistant · 跨專案進度同步</p>
      </div>

      <div className="ml-auto flex items-center gap-2.5">
        <div className="relative hidden lg:block">
          <IconV.search width="16" height="16" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="搜尋專案或任務…"
            className="w-48 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-8.5 pr-3 text-[13px] text-slate-700 placeholder:text-slate-400 focus:w-60 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
            style={{ paddingLeft: 30 }} />
          
        </div>
        <button className="relative grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
          <IconV.bell width="17" height="17" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-white"></span>
        </button>
        <div className="mx-1 h-6 w-px bg-slate-200"></div>
        <button
          onClick={onAdd}
          className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
          style={{ background: accent }}>
          
          <IconV.plus width="16" height="16" /> 新增採購專案
        </button>
        <button
          onClick={onExport}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]">
          
          <IconV.excel width="16" height="16" /> 匯出本週週報 .xlsx
        </button>
      </div>
    </header>);

}

// ---------------------------------------------------------------------------
// Summary stat helpers
function projectStats(p) {
  let total = 0,done = 0,active = 0,follow = 0;
  p.stages.forEach((s) => s.tasks.forEach((t) => {
    total++;
    if (t.status === "done" || t.status === "received") done++;else
    if (t.status === "active") active++;else
    if (t.status === "followup") follow++;
  }));
  return { total, done, active, follow, pct: total ? Math.round(done / total * 100) : 0 };
}

window.projectStats = projectStats;
Object.assign(window, { Sidebar, TopBar });