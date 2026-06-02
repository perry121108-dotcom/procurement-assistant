import { useEffect, useState } from 'react';
import type { Project, StatusKey, ViewKey } from './types';
import { INITIAL_PROJECTS } from './data/seed';
import { makeProject, setTaskRemark, setTaskStatus, type NewProjectInput } from './lib/projects';
import { downloadWeeklyReport } from './lib/exportExcel';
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
  const [reminderLeadDays] = useState<number>(persisted?.reminderLeadDays ?? 2);
  const [view, setView] = useState<ViewKey>('dashboard');
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);

  useEffect(() => {
    store.save({ version: STATE_VERSION, projects, reminderLeadDays });
  }, [projects, reminderLeadDays]);

  const setStatus = (pid: string, tid: string, v: StatusKey) =>
    setProjects((ps) => setTaskStatus(ps, pid, tid, v, systemToday()));
  const setRemark = (pid: string, tid: string, v: string) =>
    setProjects((ps) => setTaskRemark(ps, pid, tid, v));

  const createProject = (input: NewProjectInput) => {
    const np = makeProject(input);
    setProjects((ps) => [...ps, np]);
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

  const todayStr = systemToday();

  const exportExcel = () => {
    void downloadWeeklyReport(projects, { today: todayStr, reminderLeadDays });
    setToast('已匯出本週週報 Excel ✓');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100/70">
      <Sidebar view={view} setView={setView} accent={ACCENT} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onAdd={() => setModal(true)} onExport={exportExcel} accent={ACCENT} />

        <div id="scroll-area" className="flex-1 overflow-y-auto px-7 py-5">
          {view === 'dashboard' && (
            <Dashboard
              projects={projects}
              setStatus={setStatus}
              setRemark={setRemark}
              highlightId={highlight}
              showFocus={SHOW_FOCUS}
              onJump={jumpTo}
              today={todayStr}
              reminderLeadDays={reminderLeadDays}
            />
          )}
          {view === 'calendar' && (
            <CalendarView accent={ACCENT} projects={projects} today={todayStr} reminderLeadDays={reminderLeadDays} />
          )}
          {view === 'config' && <LeadTimeView accent={ACCENT} onSave={() => setToast('時效參數已儲存 ✓')} />}
        </div>
      </div>

      <AddProjectModal open={modal} onClose={() => setModal(false)} onCreate={createProject} />
      <Toast msg={toast} onDone={() => setToast('')} />
    </div>
  );
}
