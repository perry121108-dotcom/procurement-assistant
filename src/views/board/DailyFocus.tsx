import type { FocusEntry, FocusReason, Project } from '../../types';
import { buildDailyFocus } from '../../lib/focus';

interface Props {
  projects: Project[];
  onJump: (taskId: string) => void;
  today: string;
  reminderLeadDays: number;
}

const DOT: Record<FocusReason, string> = {
  overdue: 'bg-red-500',
  dueSoon: 'bg-amber-500',
  followup: 'bg-rose-500',
};

const REMARK_TONE: Record<FocusReason, string> = {
  overdue: 'text-red-600/90',
  dueSoon: 'text-amber-600/90',
  followup: 'text-rose-600/90',
};

function dueLabel(it: FocusEntry): string | null {
  if (it.daysUntil === null) return null;
  if (it.reason === 'overdue') return `逾期 ${-it.daysUntil} 天`;
  if (it.daysUntil === 0) return '今天到期';
  return `${it.daysUntil} 天後到期`;
}

export default function DailyFocus({ projects, onJump, today, reminderLeadDays }: Props) {
  const items = buildDailyFocus(projects, { today, reminderLeadDays });
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
      <div className="flex items-center gap-2.5 border-b border-rose-100 bg-gradient-to-r from-rose-50 to-white px-4 py-3">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-rose-500/10 text-rose-500">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 9v4m0 4h.01M10.3 3.86l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.14l-8-14a2 2 0 0 0-3.4 0z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <div className="leading-tight">
          <div className="text-[13.5px] font-bold text-slate-800">今日待辦焦點</div>
          <div className="text-[10.5px] font-medium text-slate-400">Daily Focus · 逾期 / 即將到期 / 待追蹤</div>
        </div>
        <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">{items.length}</span>
      </div>
      <div className="divide-y divide-slate-100">
        {items.length === 0 && (
          <div className="px-4 py-5 text-center text-[12.5px] text-slate-400">目前沒有待追蹤項目 🎉</div>
        )}
        {items.map((it) => {
          const label = dueLabel(it);
          return (
            <button
              key={it.taskId}
              onClick={() => onJump(it.taskId)}
              className="flex w-full items-start gap-2.5 px-4 py-2.5 text-left transition hover:bg-rose-50/50"
            >
              <span className={'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ' + DOT[it.reason]} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="block truncate text-[13px] font-semibold text-slate-700">{it.taskName}</span>
                  {label && (
                    <span className="shrink-0 rounded px-1 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">{label}</span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                  {it.tag}·{it.projectName} / {it.stageName}
                </span>
                {it.remark && <span className={'mt-1 block text-[11.5px] leading-snug ' + REMARK_TONE[it.reason]}>{it.remark}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
