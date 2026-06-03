import type { Project } from '../types';
import { buildMonthCells, isoDateKey, tasksToEvents, WEEKDAYS } from '../lib/calendar';

interface Props {
  accent: string;
  projects: Project[];
  today: string;
  reminderLeadDays: number;
}

export default function CalendarView({ accent, projects, today, reminderLeadDays }: Props) {
  // Derive the displayed month + "today" from the real current date.
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7)) - 1; // 0-indexed
  const todayDay = Number(today.slice(8, 10));
  const cells = buildMonthCells(year, month);
  const events = tasksToEvents(projects, { today, reminderLeadDays });

  return (
    <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
        <div className="flex items-center gap-3">
          <h2 className="text-[17px] font-bold text-slate-800">{`${year} 年 ${month + 1} 月`}</h2>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11.5px] font-semibold text-slate-500">整合所有專案里程碑</span>
        </div>
        <div className="flex max-w-[58%] flex-wrap items-center justify-end gap-x-3 gap-y-1 text-[11.5px] font-medium text-slate-500">
          {projects.length === 0 && <span className="text-slate-400">目前無里程碑</span>}
          {projects.map((p) => (
            <span key={p.id} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: p.accent }} />
              {p.tag} · {p.name}
            </span>
          ))}
          {projects.length > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: '#f43f5e' }} />逾期
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/60">
        {WEEKDAYS.map((w, i) => (
          <div
            key={w}
            className={'px-3 py-2 text-center text-[12px] font-semibold ' + (i === 0 || i === 6 ? 'text-rose-400' : 'text-slate-400')}
          >
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {cells.map((d, i) => {
          const evs = d ? events[isoDateKey(year, month, d)] : undefined;
          const isToday = d === todayDay;
          return (
            <div key={i} className={'min-h-[104px] border-b border-r border-slate-100 p-1.5 ' + (d ? '' : 'bg-slate-50/40')}>
              {d && (
                <>
                  <div
                    className={'mb-1 flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-semibold ' + (isToday ? 'text-white' : 'text-slate-500')}
                    style={isToday ? { background: accent } : {}}
                  >
                    {d}
                  </div>
                  <div className="flex flex-col gap-1">
                    {evs?.map((e, j) => (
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
