import type { Project, StatusKey } from '../../types';
import StatusSelect from '../../components/StatusSelect';
import RemarksCell from '../../components/RemarksCell';

interface Props {
  projects: Project[];
  setStatus: (pid: string, tid: string, status: StatusKey) => void;
  setRemark: (pid: string, tid: string, remark: string) => void;
  highlightId: string | null;
}

function totalTasks(p: Project): number {
  return p.stages.reduce((a, s) => a + s.tasks.length, 0);
}

function ProjectSpine({ p, span }: { p: Project; span: number }) {
  return (
    <td
      rowSpan={span}
      className="border-b border-slate-200 p-0 align-top"
      style={{ background: p.accent + '0d', borderLeft: `3px solid ${p.accent}` }}
    >
      <div className="sticky top-[60px] flex flex-col items-center gap-2 px-1 py-4">
        <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: p.accent }}>
          {p.tag}
        </span>
        <div
          className="text-[14px] font-bold tracking-wide text-slate-700"
          style={{ writingMode: 'vertical-rl', textOrientation: 'upright', letterSpacing: '1px' }}
        >
          {p.name}
        </div>
        <span className="text-[10px] font-mono text-slate-400" style={{ writingMode: 'vertical-rl' }}>
          {p.code}
        </span>
      </div>
    </td>
  );
}

function StageCell({ index, name, count }: { index: number; name: string; count: number }) {
  return (
    <td rowSpan={count} className="border-b border-r border-slate-100 bg-slate-50/40 px-3 py-2.5 align-top">
      <div className="sticky top-[60px]">
        <div className="text-[10px] font-bold text-slate-300">STAGE {index + 1}</div>
        <div className="mt-0.5 text-[13px] font-bold leading-snug text-slate-700">{name}</div>
        <div className="mt-1.5 inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-400 ring-1 ring-slate-200">
          {count} 任務
        </div>
      </div>
    </td>
  );
}

export default function TrackingTable({ projects, setStatus, setRemark, highlightId }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-bold text-slate-800">跨專案任務追蹤表</h2>
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">{projects.length} 專案</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11.5px] text-slate-400">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path d="M4 12h16M4 6h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          雙擊備註欄即可更新本週狀態
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <th className="w-[52px] border-b border-slate-200 px-2 py-2.5 text-center">專案</th>
              <th className="w-[150px] border-b border-slate-200 px-3 py-2.5">階段</th>
              <th className="border-b border-slate-200 px-3 py-2.5">任務項目</th>
              <th className="w-[136px] border-b border-slate-200 px-3 py-2.5">狀態</th>
              <th className="w-[34%] border-b border-slate-200 px-3 py-2.5">備註 / 本週更新</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => {
              const span = totalTasks(p);
              let projDone = false;
              return p.stages.map((stage, si) =>
                stage.tasks.map((task, ti) => {
                  const firstOfProject = !projDone;
                  projDone = true;
                  const hl = task.id === highlightId;
                  const tint = hl ? 'bg-rose-50' : 'group-hover:bg-slate-50/60';
                  return (
                    <tr key={task.id} data-task={task.id} className="group">
                      {firstOfProject && <ProjectSpine p={p} span={span} />}
                      {ti === 0 && <StageCell index={si} name={stage.name} count={stage.tasks.length} />}
                      <td className={'border-b border-slate-100 px-3 py-2.5 align-top transition ' + tint}>
                        <div className="flex items-start gap-2">
                          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-slate-300" />
                          <span className="text-[13.5px] font-medium leading-snug text-slate-700">{task.name}</span>
                        </div>
                      </td>
                      <td className={'border-b border-slate-100 px-3 py-2.5 align-top ' + tint}>
                        <StatusSelect value={task.status} onChange={(v) => setStatus(p.id, task.id, v)} />
                      </td>
                      <td className={'border-b border-slate-100 px-2 py-2 align-top ' + tint}>
                        <RemarksCell value={task.remark} onChange={(v) => setRemark(p.id, task.id, v)} />
                      </td>
                    </tr>
                  );
                }),
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
