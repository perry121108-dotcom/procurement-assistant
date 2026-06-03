import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Project, StatusKey } from '../../types';
import StatusSelect from '../../components/StatusSelect';
import RemarksCell from '../../components/RemarksCell';
import InlineText from '../../components/InlineText';

export interface BoardActions {
  setStatus: (pid: string, tid: string, status: StatusKey) => void;
  setRemark: (pid: string, tid: string, remark: string) => void;
  renameTask: (pid: string, tid: string, name: string) => void;
  deleteTask: (pid: string, tid: string) => void;
  addTask: (pid: string, stageName: string) => void;
  renameProject: (pid: string, name: string) => void;
  deleteProject: (pid: string) => void;
  addStage: (pid: string) => void;
  renameStage: (pid: string, fromName: string, toName: string) => void;
  deleteStage: (pid: string, stageName: string) => void;
}

interface Props {
  projects: Project[];
  actions: BoardActions;
  highlightId: string | null;
}

function totalTasks(p: Project): number {
  return p.stages.reduce((a, s) => a + s.tasks.length, 0);
}

function Dots() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="5" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="19" r="1.6" fill="currentColor" />
    </svg>
  );
}

function ProjectMenu({ p, actions }: { p: Project; actions: BoardActions }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggle = () => {
    const r = btnRef.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 4, left: r.left });
    setOpen((o) => !o);
  };

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !btnRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);

  return (
    <>
      <button ref={btnRef} onClick={toggle} className="grid h-6 w-6 place-items-center rounded text-slate-400 hover:bg-white hover:text-slate-600">
        <Dots />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            style={{ position: 'fixed', top: pos.top, left: pos.left }}
            className="z-[100] w-44 rounded-xl bg-white p-1.5 text-left shadow-xl ring-1 ring-slate-900/10 animate-[pop_.12s_ease-out]"
          >
            <div className="px-2 pb-1 pt-0.5 text-[10px] font-semibold uppercase text-slate-400">專案名稱</div>
            <InlineText
              value={p.name}
              onCommit={(v) => actions.renameProject(p.id, v)}
              className="mx-1 block rounded px-1.5 py-1 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            />
            <button
              onClick={() => {
                actions.addStage(p.id);
                setOpen(false);
              }}
              className="mt-1 flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-slate-600 hover:bg-slate-50"
            >
              ＋ 新增階段
            </button>
            <button
              onClick={() => {
                if (confirm(`確定刪除專案「${p.name}」？`)) actions.deleteProject(p.id);
                setOpen(false);
              }}
              className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-rose-600 hover:bg-rose-50"
            >
              🗑 刪除專案
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}

function ProjectSpine({ p, span, actions }: { p: Project; span: number; actions: BoardActions }) {
  return (
    <td rowSpan={span} className="border-b border-slate-200 p-0 align-top" style={{ background: p.accent + '0d', borderLeft: `3px solid ${p.accent}` }}>
      <div className="sticky top-[60px] flex flex-col items-center gap-2 px-1 py-4">
        <ProjectMenu p={p} actions={actions} />
        <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: p.accent }}>{p.tag}</span>
        <div className="text-[14px] font-bold tracking-wide text-slate-700" style={{ writingMode: 'vertical-rl', textOrientation: 'upright', letterSpacing: '1px' }}>
          {p.name}
        </div>
        <span className="text-[10px] font-mono text-slate-400" style={{ writingMode: 'vertical-rl' }}>{p.code}</span>
      </div>
    </td>
  );
}

function StageCell({ p, stageIndex, name, count, actions }: { p: Project; stageIndex: number; name: string; count: number; actions: BoardActions }) {
  return (
    <td rowSpan={count} className="group/stage border-b border-r border-slate-100 bg-slate-50/40 px-3 py-2.5 align-top">
      <div className="sticky top-[60px]">
        <div className="flex items-center justify-between">
          <div className="text-[10px] font-bold text-slate-300">STAGE {stageIndex + 1}</div>
          <button
            onClick={() => {
              if (confirm(`刪除階段「${name}」及其任務？`)) actions.deleteStage(p.id, name);
            }}
            className="opacity-0 transition group-hover/stage:opacity-100 text-[12px] text-slate-300 hover:text-rose-500"
            title="刪除階段"
          >
            ✕
          </button>
        </div>
        <InlineText
          value={name}
          onCommit={(v) => actions.renameStage(p.id, name, v)}
          className="mt-0.5 block text-[13px] font-bold leading-snug text-slate-700"
        />
        <div className="mt-1.5 inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-400 ring-1 ring-slate-200">
          {count} 任務
        </div>
        <button
          onClick={() => actions.addTask(p.id, name)}
          className="mt-2 block text-[11.5px] font-semibold text-blue-500 hover:text-blue-600"
        >
          ＋ 新增任務
        </button>
      </div>
    </td>
  );
}

export default function TrackingTable({ projects, actions, highlightId }: Props) {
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
          雙擊備註欄更新狀態 · 點任務名稱可改名
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <th className="w-[52px] border-b border-slate-200 px-2 py-2.5 text-center">專案</th>
              <th className="w-[160px] border-b border-slate-200 px-3 py-2.5">階段</th>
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
                      {firstOfProject && <ProjectSpine p={p} span={span} actions={actions} />}
                      {ti === 0 && <StageCell p={p} stageIndex={si} name={stage.name} count={stage.tasks.length} actions={actions} />}
                      <td className={'border-b border-slate-100 px-3 py-2.5 align-top transition ' + tint}>
                        <div className="group/task flex items-start gap-2">
                          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-slate-300" />
                          <InlineText
                            value={task.name}
                            onCommit={(v) => actions.renameTask(p.id, task.id, v)}
                            className="flex-1 text-[13.5px] font-medium leading-snug text-slate-700"
                          />
                          <button
                            onClick={() => actions.deleteTask(p.id, task.id)}
                            className="opacity-0 transition group-hover/task:opacity-100 text-[12px] text-slate-300 hover:text-rose-500"
                            title="刪除任務"
                          >
                            ✕
                          </button>
                        </div>
                      </td>
                      <td className={'border-b border-slate-100 px-3 py-2.5 align-top ' + tint}>
                        <StatusSelect value={task.status} onChange={(v) => actions.setStatus(p.id, task.id, v)} />
                      </td>
                      <td className={'border-b border-slate-100 px-2 py-2 align-top ' + tint}>
                        <RemarksCell value={task.remark} onChange={(v) => actions.setRemark(p.id, task.id, v)} />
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
