import { useEffect, useRef, useState } from 'react';
import type { Reminder } from '../types';
import { Icon } from './icons';

interface Props {
  onAdd: () => void;
  onExport: () => void;
  accent: string;
  query: string;
  onQuery: (q: string) => void;
  notifications: Reminder[];
  onJump: (taskId: string) => void;
}

function notifLabel(r: Reminder): string {
  if (r.klass === 'overdue') return `逾期 ${-r.daysUntil} 天`;
  if (r.daysUntil === 0) return '今天到期';
  return `${r.daysUntil} 天後到期`;
}

export default function TopBar({ onAdd, onExport, accent, query, onQuery, notifications, onJump }: Props) {
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bellOpen) return;
    const h = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [bellOpen]);

  return (
    <header className="sticky top-0 z-20 flex h-[60px] items-center gap-4 border-b border-slate-200/80 bg-white/85 px-7 backdrop-blur">
      <div className="min-w-0">
        <h1 className="truncate text-[19px] font-bold tracking-tight text-slate-800">採購專案管理隨身助理</h1>
        <p className="text-[11.5px] font-medium text-slate-400">Procurement Project Assistant · 跨專案進度同步</p>
      </div>

      <div className="ml-auto flex items-center gap-2.5">
        <div className="relative hidden lg:block">
          <Icon.search width="16" height="16" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="搜尋專案或任務…"
            className="w-48 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-8 pr-3 text-[13px] text-slate-700 placeholder:text-slate-400 focus:w-60 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
            style={{ paddingLeft: 30 }}
          />
        </div>

        <div className="relative" ref={bellRef}>
          <button
            onClick={() => setBellOpen((o) => !o)}
            className="relative grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <Icon.bell width="17" height="17" />
            {notifications.length > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {notifications.length}
              </span>
            )}
          </button>
          {bellOpen && (
            <div className="absolute right-0 z-30 mt-1.5 w-72 overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-slate-900/10 animate-[pop_.12s_ease-out]">
              <div className="border-b border-slate-100 px-3.5 py-2.5 text-[12px] font-bold text-slate-700">
                通知 · {notifications.length} 則待處理
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 && (
                  <div className="px-3.5 py-5 text-center text-[12px] text-slate-400">目前沒有提醒 🎉</div>
                )}
                {notifications.map((r) => (
                  <button
                    key={r.taskId}
                    onClick={() => {
                      onJump(r.taskId);
                      setBellOpen(false);
                    }}
                    className="flex w-full items-start gap-2 px-3.5 py-2.5 text-left hover:bg-slate-50"
                  >
                    <span className={'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ' + (r.klass === 'overdue' ? 'bg-red-500' : 'bg-amber-500')} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-semibold text-slate-700">{r.taskName}</span>
                      <span className="block truncate text-[11px] text-slate-400">{r.tag}·{r.projectName}</span>
                    </span>
                    <span className="shrink-0 text-[10.5px] font-semibold text-slate-400">{notifLabel(r)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mx-1 h-6 w-px bg-slate-200" />
        <button
          onClick={onAdd}
          className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
          style={{ background: accent }}
        >
          <Icon.plus width="16" height="16" /> 新增採購專案
        </button>
        <button
          onClick={onExport}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          <Icon.excel width="16" height="16" /> 匯出本週週報 .xlsx
        </button>
      </div>
    </header>
  );
}
