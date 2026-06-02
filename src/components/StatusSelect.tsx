import { useEffect, useRef, useState } from 'react';
import type { StatusKey } from '../types';
import { STATUS, STATUS_ORDER, TONE } from '../data/status';
import StatusPill from './StatusPill';

interface Props {
  value: StatusKey;
  onChange: (next: StatusKey) => void;
}

export default function StatusSelect({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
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
            const c = TONE[STATUS[k].tone];
            const sel = k === value;
            return (
              <button
                key={k}
                onClick={() => {
                  onChange(k);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: c.dot }} />
                <span className="flex-1">{STATUS[k].label}</span>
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
