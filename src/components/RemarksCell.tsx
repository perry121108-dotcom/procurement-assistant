import { useEffect, useRef, useState } from 'react';

interface Props {
  value: string;
  onChange: (next: string) => void;
}

export default function RemarksCell({ value, onChange }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ta = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (editing && ta.current) {
      ta.current.focus();
      ta.current.setSelectionRange(ta.current.value.length, ta.current.value.length);
    }
  }, [editing]);

  const commit = () => {
    onChange(draft.trim());
    setEditing(false);
  };

  if (editing) {
    return (
      <textarea
        ref={ta}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) commit();
          if (e.key === 'Escape') {
            setDraft(value);
            setEditing(false);
          }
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
      {value ? (
        <span className="whitespace-pre-wrap">{value}</span>
      ) : (
        <span className="text-slate-300 italic">雙擊新增備註…</span>
      )}
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        className="absolute right-1 top-1.5 opacity-0 transition group-hover/rm:opacity-100"
      >
        <path d="M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3z" stroke="#60a5fa" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
