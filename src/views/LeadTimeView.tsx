import type { LeadTimeParam } from '../types';
import { REMIND_OPTIONS } from '../data/leadtime';

interface Props {
  params: LeadTimeParam[];
  reminderLeadDays: number;
  onChangeDays: (id: string, days: number) => void;
  onChangeRemind: (n: number) => void;
  onReset: () => void;
  onSave: () => void;
  accent: string;
}

export default function LeadTimeView({ params, reminderLeadDays, onChangeDays, onChangeRemind, onReset, onSave, accent }: Props) {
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
                <button onClick={() => onChangeDays(p.id, p.days - 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                  −
                </button>
                <div className="flex w-20 items-baseline justify-center gap-1 rounded-lg bg-slate-50 py-1.5 ring-1 ring-slate-200">
                  <span className="text-[16px] font-bold text-slate-800">{p.days}</span>
                  <span className="text-[11px] text-slate-400">天</span>
                </div>
                <button onClick={() => onChangeDays(p.id, p.days + 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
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
            <div className="text-[11px] text-slate-400">任務到期前自動列入「今日待辦焦點」與通知</div>
          </div>
          <div className="flex items-center gap-2">
            {REMIND_OPTIONS.map((n) => (
              <button
                key={n}
                onClick={() => onChangeRemind(n)}
                className={'h-9 w-12 rounded-lg text-[13px] font-semibold transition ' + (reminderLeadDays === n ? 'text-white' : 'border border-slate-200 text-slate-500 hover:bg-slate-50')}
                style={reminderLeadDays === n ? { background: accent } : {}}
              >
                {n} 天
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2.5">
        <button onClick={onReset} className="rounded-lg border border-slate-200 px-4 py-2 text-[13px] font-semibold text-slate-500 hover:bg-slate-50">
          還原預設
        </button>
        <button onClick={onSave} className="rounded-lg px-5 py-2 text-[13px] font-semibold text-white shadow-sm hover:brightness-105" style={{ background: accent }}>
          儲存設定
        </button>
      </div>
    </div>
  );
}
