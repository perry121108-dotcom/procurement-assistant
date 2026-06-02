import { useState } from 'react';

interface Props {
  onSave: () => void;
  accent: string;
}

interface Param {
  id: string;
  label: string;
  sub: string;
  days: number;
}

const DEFAULT_PARAMS: Param[] = [
  { id: 'review', label: '內部初審作業', sub: 'Internal review', days: 3 },
  { id: 'emc', label: 'EMC 認證測試', sub: 'EMC certification', days: 14 },
  { id: 'safety', label: '安規認證測試', sub: 'Safety certification', days: 21 },
  { id: 'cdf', label: 'CDF 清單彙整', sub: 'CDF compilation', days: 5 },
  { id: 'color', label: '色彩計畫確認', sub: 'Color plan', days: 10 },
  { id: 'pkg', label: '外包裝設計', sub: 'Packaging design', days: 12 },
  { id: 'channel', label: '通路規劃確認', sub: 'Channel planning', days: 7 },
];

const REMIND_OPTIONS = [1, 2, 3, 5];

export default function LeadTimeView({ onSave, accent }: Props) {
  const [params, setParams] = useState<Param[]>(DEFAULT_PARAMS);
  const [remind, setRemind] = useState(2);

  const setDays = (id: string, v: number) =>
    setParams((ps) => ps.map((p) => (p.id === id ? { ...p, days: Math.max(0, v) } : p)));

  const reset = () => {
    setParams(DEFAULT_PARAMS);
    setRemind(2);
  };

  return (
    <div className="max-w-3xl space-y-4">
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
        <div className="border-b border-slate-200/80 px-5 py-4">
          <h2 className="text-[16px] font-bold text-slate-800">時效參數設定</h2>
          <p className="mt-0.5 text-[12px] text-slate-400">設定各階段標準工時，系統將自動推算交期並於到期前提醒。</p>
        </div>
        <div className="divide-y divide-slate-100">
          {params.map((p) => (
            <div key={p.id} className="flex items-center gap-4 px-5 py-3.5">
              <div className="flex-1">
                <div className="text-[13.5px] font-semibold text-slate-700">{p.label}</div>
                <div className="text-[11px] text-slate-400">{p.sub}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setDays(p.id, p.days - 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                  −
                </button>
                <div className="flex w-20 items-baseline justify-center gap-1 rounded-lg bg-slate-50 py-1.5 ring-1 ring-slate-200">
                  <span className="text-[16px] font-bold text-slate-800">{p.days}</span>
                  <span className="text-[11px] text-slate-400">天</span>
                </div>
                <button onClick={() => setDays(p.id, p.days + 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[13.5px] font-semibold text-slate-700">到期前提醒天數</div>
            <div className="text-[11px] text-slate-400">任務到期前自動列入「今日待辦焦點」</div>
          </div>
          <div className="flex items-center gap-2">
            {REMIND_OPTIONS.map((n) => (
              <button
                key={n}
                onClick={() => setRemind(n)}
                className={'h-9 w-12 rounded-lg text-[13px] font-semibold transition ' + (remind === n ? 'text-white' : 'border border-slate-200 text-slate-500 hover:bg-slate-50')}
                style={remind === n ? { background: accent } : {}}
              >
                {n} 天
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2.5">
        <button onClick={reset} className="rounded-lg border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-500 hover:bg-slate-50">
          還原預設
        </button>
        <button onClick={onSave} className="rounded-lg px-5 py-2 text-[13px] font-semibold text-white shadow-sm hover:brightness-105" style={{ background: accent }}>
          儲存設定
        </button>
      </div>
    </div>
  );
}
