import type { StatusKey } from '../types';
import { STATUS, TONE } from '../data/status';

interface Props {
  statusKey: StatusKey;
  withCaret?: boolean;
}

export default function StatusPill({ statusKey, withCaret }: Props) {
  const s = STATUS[statusKey] ?? STATUS.notstarted;
  const c = TONE[s.tone];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full pl-2 pr-2.5 py-1 text-[12.5px] font-semibold whitespace-nowrap"
      style={{ color: c.text, background: c.bg, boxShadow: `inset 0 0 0 1px ${c.ring}` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.dot }} />
      {s.label}
      {withCaret && (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" className="-mr-0.5 opacity-60">
          <path d="M6 9l6 6 6-6" stroke={c.text} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}
