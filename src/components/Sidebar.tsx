import type { ViewKey } from '../types';
import { Icon } from './icons';

interface Props {
  view: ViewKey;
  setView: (v: ViewKey) => void;
  accent: string;
  user: string;
  onLogout: () => void;
}

const NAV: Array<{ id: ViewKey; label: string; sub: string; icon: (typeof Icon)[keyof typeof Icon] }> = [
  { id: 'dashboard', label: '專案進度儀表板', sub: 'Project Dashboard', icon: Icon.dashboard },
  { id: 'calendar', label: '整合型行事曆', sub: 'Unified Calendar', icon: Icon.calendar },
  { id: 'config', label: '時效參數設定', sub: 'Lead Time Config', icon: Icon.settings },
];

export default function Sidebar({ view, setView, accent, user, onLogout }: Props) {
  return (
    <aside className="flex w-[244px] shrink-0 flex-col border-r border-slate-200/80 bg-white">
      <div className="flex items-center gap-2.5 px-5 pt-5 pb-4">
        <div className="grid h-9 w-9 place-items-center rounded-xl text-white shadow-sm" style={{ background: accent }}>
          <Icon.layers width="20" height="20" />
        </div>
        <div className="leading-tight">
          <div className="text-[14px] font-bold tracking-tight text-slate-800">採購助理</div>
          <div className="text-[10.5px] font-medium text-slate-400">Procurement Suite</div>
        </div>
      </div>

      <nav className="flex flex-col gap-1 px-3 pt-2">
        <div className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">主選單</div>
        {NAV.map((n) => {
          const active = view === n.id;
          return (
            <button
              key={n.id}
              onClick={() => setView(n.id)}
              className={
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ' +
                (active ? 'text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100')
              }
              style={active ? { background: accent } : {}}
            >
              <n.icon width="19" height="19" className={active ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'} />
              <span className="flex-1 leading-tight">
                <span className="block text-[13.5px] font-semibold">{n.label}</span>
                <span className={'block text-[10px] ' + (active ? 'text-white/70' : 'text-slate-400')}>{n.sub}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto px-4 pb-4">
        <div className="rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200/70">
          <div className="text-[11px] font-semibold text-slate-500">本週週期</div>
          <div className="mt-0.5 text-[13px] font-bold text-slate-700">W23 · 6/1 – 6/7</div>
          <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> 自動同步中
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2.5 px-1">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-slate-200 text-[12px] font-bold text-slate-500">
            {user.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[12.5px] font-semibold text-slate-700">{user}</div>
            <div className="text-[10.5px] text-slate-400">產品開發部</div>
          </div>
          <button onClick={onLogout} title="登出" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M15 12H3m0 0 4-4m-4 4 4 4M11 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
