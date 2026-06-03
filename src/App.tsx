import { useCallback, useEffect, useState } from 'react';
import type { LeadTimeParam, Project, ViewKey } from './types';
import { DEFAULT_LEAD_PARAMS, DEFAULT_REMINDER_LEAD_DAYS } from './data/leadtime';
import type { NewProjectInput } from './lib/projects';
import { buildNotifications } from './lib/notifications';
import { createLocalStorageStore, STATE_VERSION } from './lib/store';
import { today as systemToday } from './lib/dates';
import * as api from './lib/apiClient';
import type { BoardActions } from './views/board/TrackingTable';
import Sidebar from './components/Sidebar';
import Login from './components/Login';
import TopBar from './components/TopBar';
import Toast from './components/Toast';
import AddProjectModal from './components/AddProjectModal';
import Dashboard from './views/Dashboard';
import CalendarView from './views/CalendarView';
import LeadTimeView from './views/LeadTimeView';

const ACCENT = '#2563eb';
const SHOW_FOCUS = true;

const store = createLocalStorageStore();
const prefs = store.load();

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reminderLeadDays, setReminderLeadDays] = useState(prefs?.reminderLeadDays ?? DEFAULT_REMINDER_LEAD_DAYS);
  const [leadTimeParams, setLeadTimeParams] = useState<LeadTimeParam[]>(prefs?.leadTimeParams ?? DEFAULT_LEAD_PARAMS);
  const [view, setView] = useState<ViewKey>('dashboard');
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setProjects(await api.getProjects());
      setError('');
    } catch {
      setError('無法連線後端 API（請確認伺服器執行中：npm run server）');
    }
  }, []);

  useEffect(() => {
    api
      .me()
      .then((u) => {
        setUser(u.username);
        return refresh();
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, [refresh]);

  const onAuthed = (username: string) => {
    setUser(username);
    void refresh();
  };

  const onLogout = () => {
    void api.logout().finally(() => {
      setUser(null);
      setProjects([]);
    });
  };

  useEffect(() => {
    store.save({ version: STATE_VERSION, reminderLeadDays, leadTimeParams });
  }, [reminderLeadDays, leadTimeParams]);

  const todayStr = systemToday();
  const notifications = buildNotifications(projects, { today: todayStr, reminderLeadDays });

  const run = (op: Promise<unknown>): void => {
    void op.then(refresh).catch(() => setError('操作失敗，請重試'));
  };

  const actions: BoardActions = {
    setStatus: (pid, tid, v) => run(api.patchTask(pid, tid, { status: v })),
    setRemark: (pid, tid, v) => run(api.patchTask(pid, tid, { remark: v })),
    renameTask: (pid, tid, name) => run(api.patchTask(pid, tid, { name })),
    deleteTask: (pid, tid) => run(api.deleteTask(pid, tid)),
    addTask: (pid, stageName) => run(api.addTask(pid, stageName)),
    renameProject: (pid, name) => run(api.renameProject(pid, name)),
    deleteProject: (pid) => run(api.deleteProject(pid)),
    addStage: (pid) => run(api.addStage(pid)),
    renameStage: (pid, from, to) => run(api.renameStage(pid, from, to)),
    deleteStage: (pid, name) => run(api.deleteStage(pid, name)),
  };

  const createProject = async (input: NewProjectInput) => {
    await api.createProject(input);
    await refresh();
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
    void api.downloadWeeklyReport().catch(() => setError('匯出失敗，請確認後端執行中'));
    setToast('已匯出本週週報 Excel ✓');
  };

  const changeLeadDays = (id: string, days: number) =>
    setLeadTimeParams((ps) => ps.map((p) => (p.id === id ? { ...p, days: Math.max(0, days) } : p)));

  const resetLeadTime = () => {
    setLeadTimeParams(DEFAULT_LEAD_PARAMS);
    setReminderLeadDays(DEFAULT_REMINDER_LEAD_DAYS);
  };

  if (loading) {
    return <div className="grid h-screen place-items-center bg-slate-100/70 text-[13px] text-slate-400">載入中…</div>;
  }
  if (!user) {
    return <Login onAuthed={onAuthed} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100/70">
      <Sidebar view={view} setView={setView} accent={ACCENT} user={user} onLogout={onLogout} />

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
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">{error}</div>
          )}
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
