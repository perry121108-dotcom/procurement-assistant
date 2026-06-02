// ---- Procurement Assistant: App ----
const { useState: useS, useEffect: useE } = React;

const FONTS = {
  "Noto Sans TC": `"Noto Sans TC", system-ui, sans-serif`,
  "Source Han": `"Noto Serif TC", "Noto Sans TC", serif`,
  "Sans + Mono": `"IBM Plex Sans", "Noto Sans TC", system-ui, sans-serif`
};

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#2563eb",
  "fontKey": "Noto Sans TC",
  "compact": false,
  "showFocus": true
} /*EDITMODE-END*/;

function Toast({ msg, onDone }) {
  useE(() => {if (!msg) return;const id = setTimeout(onDone, 2600);return () => clearTimeout(id);}, [msg]);
  if (!msg) return null;
  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 animate-[pop_.18s_ease-out]">
      <div className="flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-[13px] font-semibold text-white shadow-2xl">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {msg}
      </div>
    </div>);

}

function AddProjectModal({ open, onClose, onCreate }) {
  const [name, setName] = useS("");
  const [tag, setTag] = useS("");
  const [code, setCode] = useS("");
  if (!open) return null;
  const submit = () => {
    if (!name.trim()) return;
    onCreate({ name: name.trim(), tag: tag.trim() || "新案", code: code.trim() || "NEW-0000" });
    setName("");setTag("");setCode("");
  };
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-[fade_.15s_ease-out]" onMouseDown={onClose}>
      <div className="w-[440px] rounded-2xl bg-white p-6 shadow-2xl animate-[pop_.16s_ease-out]" onMouseDown={(e) => e.stopPropagation()}>
        <h3 className="text-[17px] font-bold text-slate-800">新增採購專案</h3>
        <p className="mt-0.5 text-[12px] text-slate-400">建立後將套用標準階段流程範本。</p>
        <div className="mt-5 space-y-3.5">
          <label className="block">
            <span className="text-[12px] font-semibold text-slate-500">專案名稱</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoFocus placeholder="例：聲寶氣炸鍋 開發專案"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[12px] font-semibold text-slate-500">品牌標籤</span>
              <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="趣氪"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10" />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold text-slate-500">專案編號</span>
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="KX-2408"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[14px] text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10" />
            </label>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-500 hover:bg-slate-50">取消</button>
          <button onClick={submit} className="rounded-lg bg-blue-600 px-5 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700">建立專案</button>
        </div>
      </div>
    </div>);

}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const accent = t.accent;
  const [projects, setProjects] = useS(window.INITIAL_PROJECTS);
  const [view, setView] = useS("dashboard");
  const [toast, setToast] = useS("");
  const [modal, setModal] = useS(false);
  const [highlight, setHighlight] = useS(null);

  const setStatus = (pid, tid, v) => setProjects((ps) => ps.map((p) => p.id !== pid ? p : {
    ...p, stages: p.stages.map((s) => ({ ...s, tasks: s.tasks.map((tk) => tk.id === tid ? { ...tk, status: v } : tk) }))
  }));
  const setRemark = (pid, tid, v) => setProjects((ps) => ps.map((p) => p.id !== pid ? p : {
    ...p, stages: p.stages.map((s) => ({ ...s, tasks: s.tasks.map((tk) => tk.id === tid ? { ...tk, remark: v } : tk) }))
  }));

  const createProject = ({ name, tag, code }) => {
    const np = {
      id: "p" + Date.now(), name, tag, code, owner: "陳采購", accent: "#0891b2",
      stages: [
      { name: "內部測試（初審）", tasks: [
        { id: "n" + Date.now() + "a", name: "廠商資料提供（規格 / 說明書）", status: "notstarted", remark: "" },
        { id: "n" + Date.now() + "b", name: "規格書確認簽核", status: "notstarted", remark: "" }]
      },
      { name: "認證樣機提供認證", tasks: [
        { id: "n" + Date.now() + "c", name: "EMC 樣機提供日期", status: "notstarted", remark: "" }]
      }]

    };
    setProjects((ps) => [...ps, np]);
    setModal(false);
    setView("dashboard");
    setToast(`已新增專案「${name}」`);
  };

  const jumpTo = (tid) => {
    setView("dashboard");
    setHighlight(tid);
    setTimeout(() => {
      const el = document.getElementById("scroll-area");
      const row = document.querySelector(`[data-task="${tid}"]`);
      setTimeout(() => setHighlight(null), 2200);
    }, 50);
  };

  const exportExcel = () => {
    const rows = [["品牌", "專案", "專案編號", "階段", "任務項目", "狀態", "備註 / 本週更新"]];
    projects.forEach((p) => p.stages.forEach((s) => s.tasks.forEach((tk) => {
      rows.push([p.tag, p.name, p.code, s.name, tk.name, (window.STATUS[tk.status] || {}).label || "", tk.remark || ""]);
    })));
    const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const body = rows.map((r, i) =>
    "<tr>" + r.map((c) => `<td style="border:1px solid #ccc;padding:4px 8px;font-family:'Microsoft JhengHei',sans-serif;${i === 0 ? "background:#2563eb;color:#fff;font-weight:bold;" : ""}">${esc(c)}</td>`).join("") + "</tr>"
    ).join("");
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>W23週報</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><h3>採購週報 · W23 (6/1–6/7)</h3><table style="border-collapse:collapse">${body}</table></body></html>`;
    const blob = new Blob(["\ufeff", html], { type: "application/vnd.ms-excel;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `採購週報_W23_2026-06-07.xls`;
    document.body.appendChild(a);a.click();a.remove();
    setToast("已匯出本週週報 Excel ✓");
  };

  return (
    <div className={"flex h-screen overflow-hidden bg-slate-100/70 " + (t.compact ? "compact" : "")}
    style={{ fontFamily: FONTS[t.fontKey] || FONTS["Noto Sans TC"] }}>
      <Sidebar view={view} setView={setView} accent={accent} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onAdd={() => setModal(true)} onExport={exportExcel} accent={accent} />

        <div id="scroll-area" className="flex-1 overflow-y-auto px-7 py-5" style={{ width: "940px" }}>
          {view === "dashboard" &&
          <div className="flex gap-5">
              <div className="min-w-0 flex-1 space-y-4">
                <StatCards projects={projects} />
                <TrackingTable projects={projects} setStatus={setStatus} setRemark={setRemark} highlightId={highlight} />
              </div>
              {t.showFocus &&
            <div className="w-[300px] shrink-0" style={{ width: "250px", textAlign: "center" }}>
                  <div className="sticky top-0 space-y-4">
                    <DailyFocus projects={projects} onJump={jumpTo} />
                  </div>
                </div>
            }
            </div>
          }
          {view === "calendar" && <CalendarView accent={accent} />}
          {view === "config" && <LeadTimeView accent={accent} onSave={() => setToast("時效參數已儲存 ✓")} />}
        </div>
      </div>

      <AddProjectModal open={modal} onClose={() => setModal(false)} onCreate={createProject} />
      <Toast msg={toast} onDone={() => setToast("")} />

      <TweaksPanel>
        <TweakSection label="品牌主色" />
        <TweakColor label="Primary" value={t.accent}
        options={["#2563eb", "#0f766e", "#7c3aed", "#0891b2", "#475569"]}
        onChange={(v) => setTweak("accent", v)} />
        <TweakSection label="字體" />
        <TweakSelect label="Font" value={t.fontKey} options={Object.keys(FONTS)} onChange={(v) => setTweak("fontKey", v)} />
        <TweakSection label="版面" />
        <TweakToggle label="緊湊密度" value={t.compact} onChange={(v) => setTweak("compact", v)} />
        <TweakToggle label="顯示今日待辦焦點" value={t.showFocus} onChange={(v) => setTweak("showFocus", v)} />
      </TweaksPanel>
    </div>);

}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);