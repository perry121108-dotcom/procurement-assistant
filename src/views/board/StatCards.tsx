import type { Project } from '../../types';
import { aggregateStats } from '../../lib/stats';

interface Props {
  projects: Project[];
}

export default function StatCards({ projects }: Props) {
  const s = aggregateStats(projects);
  const cards = [
    { label: '進行中專案', value: projects.length, unit: '案', dot: '#2563eb', note: 'Active projects' },
    { label: '已完成任務', value: s.done, unit: '/ ' + s.total, dot: '#10b981', note: s.pct + '% 完成率' },
    { label: '執行中任務', value: s.active, unit: '項', dot: '#f59e0b', note: 'In progress' },
    { label: '待追蹤', value: s.follow, unit: '項', dot: '#f43f5e', note: '需今日處理' },
  ];

  return (
    <div className="grid grid-cols-4 gap-3">
      {cards.map((c) => (
        <div key={c.label} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
          <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.dot }} />
            {c.label}
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-[26px] font-bold leading-none tracking-tight text-slate-800">{c.value}</span>
            <span className="text-[12px] font-semibold text-slate-400">{c.unit}</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">{c.note}</div>
        </div>
      ))}
    </div>
  );
}
