// ---- Procurement Assistant: components ----
const { useState, useRef, useEffect } = React;

const STATUS = window.STATUS;
const STATUS_ORDER = window.STATUS_ORDER;
const TONE = window.TONE;

// ---------------------------------------------------------------------------
// StatusPill — the colored chip
function StatusPill({ statusKey, withCaret }) {
  const s = STATUS[statusKey] || STATUS.notstarted;
  const c = TONE[s.tone];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full pl-2 pr-2.5 py-1 text-[12.5px] font-semibold whitespace-nowrap"
      style={{ color: c.text, background: c.bg, boxShadow: `inset 0 0 0 1px ${c.ring}` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.dot }}></span>
      {s.label}
      {withCaret && (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" className="-mr-0.5 opacity-60">
          <path d="M6 9l6 6 6-6" stroke={c.text} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

// StatusSelect — interactive dropdown
function StatusSelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer transition hover:brightness-[0.97] active:scale-[0.98] focus:outline-none"
      >
        <StatusPill statusKey={value} withCaret />
      </button>
      {open && (
        <div className="absolute z-30 mt-1.5 left-0 min-w-[140px] rounded-xl bg-white py-1.5 shadow-xl ring-1 ring-slate-900/10 animate-[pop_.12s_ease-out]">
          {STATUS_ORDER.map((k) => {
            const s = STATUS[k];
            const c = TONE[s.tone];
            const sel = k === value;
            return (
              <button
                key={k}
                onClick={() => { onChange(k); setOpen(false); }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: c.dot }}></span>
                <span className="flex-1">{s.label}</span>
                {sel && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M5 13l4 4L19 7" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// RemarksCell — double-click to edit
function RemarksCell({ value, onChange }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ta = useRef(null);

  useEffect(() => { setDraft(value); }, [value]);
  useEffect(() => {
    if (editing && ta.current) {
      ta.current.focus();
      ta.current.setSelectionRange(ta.current.value.length, ta.current.value.length);
    }
  }, [editing]);

  const commit = () => { onChange(draft.trim()); setEditing(false); };

  if (editing) {
    return (
      <textarea
        ref={ta}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) commit();
          if (e.key === "Escape") { setDraft(value); setEditing(false); }
        }}
        rows={Math.max(2, Math.ceil((draft.length || 1) / 22))}
        className="w-full resize-none rounded-lg border border-blue-400 bg-blue-50/40 px-2.5 py-1.5 text-[13px] leading-relaxed text-slate-700 shadow-[0_0_0_3px_rgba(37,99,235,0.12)] focus:outline-none"
        placeholder="輸入本週狀態說明…"
      />
    );
  }

  return (
    <div
      onDoubleClick={() => setEditing(true)}
      title="雙擊編輯"
      className="group/rm relative -mx-1 min-h-[26px] cursor-text rounded-lg px-2.5 py-1 text-[13px] leading-relaxed text-slate-600 transition hover:bg-blue-50/60 hover:ring-1 hover:ring-blue-200"
    >
      {value
        ? <span className="whitespace-pre-wrap">{value}</span>
        : <span className="text-slate-300 italic">雙擊新增備註…</span>}
      <svg
        width="13" height="13" viewBox="0 0 24 24" fill="none"
        className="absolute right-1 top-1.5 opacity-0 transition group-hover/rm:opacity-100"
      >
        <path d="M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3z" stroke="#60a5fa" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Icons (inline, stroked)
const Icon = {
  dashboard: (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><rect x="3" y="3" width="7" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.8"/><rect x="14" y="3" width="7" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.8"/><rect x="14" y="12" width="7" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.8"/><rect x="3" y="16" width="7" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.8"/></svg>),
  calendar: (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><rect x="3" y="5" width="18" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.8"/><path d="M3 9.5h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>),
  settings: (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" stroke="currentColor" strokeWidth="1.8"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 7.6 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3.6 14H3.5a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 5 8.4a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 10 3.6h0A1.65 1.65 0 0 0 11 2.09V2a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 21.4 9h.09a2 2 0 0 1 0 4H21.4a1.65 1.65 0 0 0-1.5 1z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>),
  plus: (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>),
  excel: (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><rect x="3" y="3" width="18" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.8"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>),
  bell: (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9zM13.7 21a2 2 0 0 1-3.4 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>),
  search: (p) => (<svg viewBox="0 0 24 24" fill="none" {...p}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8"/><path d="m20 20-3-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>),
};
window.Icon = Icon;

Object.assign(window, { StatusPill, StatusSelect, RemarksCell });
