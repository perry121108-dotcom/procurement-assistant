// ---- Procurement Assistant: Calendar + Lead Time Config ----
const { useState: useStateX } = React;

// ---------------------------------------------------------------------------
// CalendarView — month grid with task milestones
function CalendarView({ accent }) {
  const year = 2026, month = 5; // June (0-indexed)
  const monthName = "2026 年 6 月";
  const events = {
    "2026-06-02": [{ t: "廠商資料配齊", c: "#2563eb", tag: "趣氪" }, { t: "EMC 樣機送件", c: "#2563eb", tag: "趣氪" }],
    "2026-06-04": [{ t: "微波爐規格簽核", c: "#7c3aed", tag: "聲寶" }],
    "2026-06-05": [{ t: "EMC 測試結果預計", c: "#f43f5e", tag: "趣氪" }],
    "2026-06-07": [{ t: "初審功能測試完成", c: "#f59e0b", tag: "趣氪" }],
    "2026-06-10": [{ t: "認證樣機交期", c: "#7c3aed", tag: "聲寶" }],
    "2026-06-15": [{ t: "色彩計畫啟動", c: "#2563eb", tag: "趣氪" }],
  };
  const first = new Date(year, month, 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const today = 2;
  const wd = ["日", "一", "二", "三", "四", "五", "六"];

  return (
    <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
        <div className="flex items-center gap-3">
          <h2 className="text-[17px] font-bold text-slate-800">{monthName}</h2>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11.5px] font-semibold text-slate-500">整合所有專案里程碑</span>
        </div>
        <div className="flex items-center gap-4 text-[11.5px] font-medium text-slate-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-600"></span>趣氪 · 開飲機</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-violet-600"></span>聲寶 · 微波爐</span>
        </div>
      </div>
      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/60">
        {wd.map((w, i) => (
          <div key={i} className={"px-3 py-2 text-center text-[12px] font-semibold " + (i === 0 || i === 6 ? "text-rose-400" : "text-slate-400")}>{w}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((d, i) => {
          const key = d ? `2026-06-${String(d).padStart(2, "0")}` : null;
          const evs = key ? events[key] : null;
          const isToday = d === today;
          return (
            <div key={i} className={"min-h-[104px] border-b border-r border-slate-100 p-1.5 " + (d ? "" : "bg-slate-50/40")}>
              {d && (
                <>
                  <div className={"mb-1 flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-semibold " +
                    (isToday ? "text-white" : "text-slate-500")} style={isToday ? { background: accent } : {}}>
                    {d}
                  </div>
                  <div className="flex flex-col gap-1">
                    {evs && evs.map((e, j) => (
                      <div key={j} className="truncate rounded-md px-1.5 py-1 text-[10.5px] font-semibold text-white" style={{ background: e.c }} title={e.t}>
                        {e.t}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// LeadTimeView — configurable lead-time parameters
function LeadTimeView({ onSave, accent }) {
  const [params, setParams] = useStateX([
    { id: "review", label: "內部初審作業", sub: "Internal review", days: 3 },
    { id: "emc", label: "EMC 認證測試", sub: "EMC certification", days: 14 },
    { id: "safety", label: "安規認證測試", sub: "Safety certification", days: 21 },
    { id: "cdf", label: "CDF 清單彙整", sub: "CDF compilation", days: 5 },
    { id: "color", label: "色彩計畫確認", sub: "Color plan", days: 10 },
    { id: "pkg", label: "外包裝設計", sub: "Packaging design", days: 12 },
    { id: "channel", label: "通路規劃確認", sub: "Channel planning", days: 7 },
  ]);
  const [remind, setRemind] = useStateX(2);

  const setDays = (id, v) => setParams((ps) => ps.map((p) => p.id === id ? { ...p, days: Math.max(0, v) } : p));

  return (
    <div className="max-w-3xl space-y-4">
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
        <div className="border-b border-slate-200/80 px-5 py-4">
          <h2 className="text-[16px] font-bold text-slate-800">時效參數設定</h2>
          <p className="mt-0.5 text-[12px] text-slate-400">設定各階段標準工時，系統將自動推算交期並於到期前提醒。</p>
        </div>
        <div className="divide-y divide-slate-100">
          {params.map((p) => (
            <div key={p.id} className="flex items-center gap-4 px-5 py-3.5">
              <div className="flex-1">
                <div className="text-[13.5px] font-semibold text-slate-700">{p.label}</div>
                <div className="text-[11px] text-slate-400">{p.sub}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setDays(p.id, p.days - 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">−</button>
                <div className="flex w-20 items-baseline justify-center gap-1 rounded-lg bg-slate-50 py-1.5 ring-1 ring-slate-200">
                  <span className="text-[16px] font-bold text-slate-800">{p.days}</span>
                  <span className="text-[11px] text-slate-400">天</span>
                </div>
                <button onClick={() => setDays(p.id, p.days + 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">+</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[13.5px] font-semibold text-slate-700">到期前提醒天數</div>
            <div className="text-[11px] text-slate-400">任務到期前自動列入「今日待辦焦點」</div>
          </div>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 5].map((n) => (
              <button key={n} onClick={() => setRemind(n)}
                className={"h-9 w-12 rounded-lg text-[13px] font-semibold transition " + (remind === n ? "text-white" : "border border-slate-200 text-slate-500 hover:bg-slate-50")}
                style={remind === n ? { background: accent } : {}}>{n} 天</button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2.5">
        <button className="rounded-lg border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-500 hover:bg-slate-50">還原預設</button>
        <button onClick={onSave} className="rounded-lg px-5 py-2 text-[13px] font-semibold text-white shadow-sm hover:brightness-105" style={{ background: accent }}>儲存設定</button>
      </div>
    </div>
  );
}

Object.assign(window, { CalendarView, LeadTimeView });
