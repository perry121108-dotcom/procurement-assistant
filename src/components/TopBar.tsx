import { Icon } from './icons';

interface Props {
  onAdd: () => void;
  onExport: () => void;
  accent: string;
}

export default function TopBar({ onAdd, onExport, accent }: Props) {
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
            placeholder="搜尋專案或任務…"
            className="w-48 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-8 pr-3 text-[13px] text-slate-700 placeholder:text-slate-400 focus:w-60 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
            style={{ paddingLeft: 30 }}
          />
        </div>
        <button className="relative grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
          <Icon.bell width="17" height="17" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>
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
