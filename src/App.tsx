import { useEffect, useState } from 'react';
import type { LeadTimeParam, Project, ViewKey } from './types';
import { INITIAL_PROJECTS } from './data/seed';
import { DEFAULT_LEAD_PARAMS, DEFAULT_REMINDER_LEAD_DAYS } from './data/leadtime';
import {
  addStage,
  addTask,
  deleteProject,
  deleteStage,
  deleteTask,
  makeProject,
  renameProject,
  renameStage,
  renameTask,
  setTaskRemark,
  setTaskStatus,
  type NewProjectInput,
} from './lib/projects';
import type { BoardActions } from './views/board/TrackingTable';
import { downloadWeeklyReport } from './lib/exportExcel';
import { buildNotifications } from './lib/notifications';
import { createLocalStorageStore, STATE_VERSION } from './lib/store';
import { today as systemToday } from './lib/dates';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Toast from './components/Toast';
import AddProjectModal from './components/AddProjectModal';
import Dashboard from './views/Dashboard';
import CalendarView from './views/CalendarView';
import LeadTimeView from './views/LeadTimeView';

const ACCENT = '#2563eb';
const SHOW_FOCUS = true;

const store = createLocalStorageStore();
const persisted = store.load();

export default function App() {
  const [projects, setProjects] = useState<Project[]>(persisted?.projects ?? INITIAL_PROJECTS);
  const [reminderLeadDays, setReminderLeadDays] = useState<number>(persisted?.reminderLeadDays ?? DEFAULT_REMINDER_LEAD_DAYS);
  const [leadTimeParams, setLeadTimeParams] = useState<LeadTimeParam[]>(persisted?.leadTimeParams ?? DEFAULT_LEAD_PARAMS);
  const [view, setView] = useState<ViewKey>('dashboard');
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);

  useEffect(() => {
    store.save({ version: STATE_VERSION, projects, reminderLeadDays, leadTimeParams });
  }, [projects, reminderLeadDays, leadTimeParams]);

  const todayStr = systemToday();
  const notifications = buildNotifications(projects, { today: todayStr, reminderLeadDays });

  const actions: BoardActions = {
    setStatus: (pid, tid, v) => setProjects((ps) => setTaskStatus(ps, pid, tid, v, systemToday())),
    setRemark: (pid, tid, v) => setProjects((ps) => setTaskRemark(ps, pid, tid, v)),
    renameTask: (pid, tid, name) => setProjects((ps) => renameTask(ps, pid, tid, name)),
    deleteTask: (pid, tid) => setProjects((ps) => deleteTask(ps, pid, tid)),
    addTask: (pid, stageIndex) => setProjects((ps) => addTask(ps, pid, stageIndex)),
    renameProject: (pid, name) => setProjects((ps) => renameProject(ps, pid, name)),
    deleteProject: (pid) => setProjects((ps) => deleteProject(ps, pid)),
    addStage: (pid) => setProjects((ps) => addStage(ps, pid)),
    renameStage: (pid, stageIndex, name) => setProjects((ps) => renameStage(ps, pid, stageIndex, name)),
    deleteStage: (pid, stageIndex) => setProjects((ps) => deleteStage(ps, pid, stageIndex)),
  };

  const createProject = (input: NewProjectInput) => {
    setProjects((ps) => [...ps, makeProject(input)]);
    setModal(false);
    setView('dashboard');
    setToast(`已新增專案「${input.name}」`);
  };

  const jumpTo = (tid: string) => {
    setView('dashboard');
    setHighlight(tid);
    setTimeout(() => {
      document.querySelector(`[data-task="${tid}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    setTimeout(() => setHighlight(null), 2200);
  };

  const exportExcel = () => {
    void downloadWeeklyReport(projects, { today: todayStr, reminderLeadDays });
    setToast('已匯出本週週報 Excel ✓');
  };

  const changeLeadDays = (id: string, days: number) =>
    setLeadTimeParams((ps) => ps.map((p) => (p.id === id ? { ...p, days: Math.max(0, days) } : p)));

  const resetLeadTime = () => {
    setLeadTimeParams(DEFAULT_LEAD_PARAMS);
    setReminderLeadDays(DEFAULT_REMINDER_LEAD_DAYS);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100/70">
      <Sidebar view={view} setView={setView} accent={ACCENT} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          onAdd={() => setModal(true)}
          onExport={exportExcel}
          accent={ACCENT}
          query={query}
          onQuery={setQuery}
          notifications={notifications}
          onJump={jumpTo}
        />

        <div id="scroll-area" className="flex-1 overflow-y-auto px-7 py-5">
          {view === 'dashboard' && (
            <Dashboard
              projects={projects}
              actions={actions}
              highlightId={highlight}
              showFocus={SHOW_FOCUS}
              onJump={jumpTo}
              today={todayStr}
              reminderLeadDays={reminderLeadDays}
              query={query}
            />
          )}
          {view === 'calendar' && (
            <CalendarView accent={ACCENT} projects={projects} today={todayStr} reminderLeadDays={reminderLeadDays} />
          )}
          {view === 'config' && (
            <LeadTimeView
              accent={ACCENT}
              params={leadTimeParams}
              reminderLeadDays={reminderLeadDays}
              onChangeDays={changeLeadDays}
              onChangeRemind={setReminderLeadDays}
              onReset={resetLeadTime}
              onSave={() => setToast('時效參數已儲存 ✓')}
            />
          )}
        </div>
      </div>

      <AddProjectModal open={modal} onClose={() => setModal(false)} onCreate={createProject} />
      <Toast msg={toast} onDone={() => setToast('')} />
    </div>
  );
}
