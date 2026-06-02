import type { Project, StatusKey } from '../types';
import { filterBoard } from '../lib/search';
import StatCards from './board/StatCards';
import TrackingTable from './board/TrackingTable';
import DailyFocus from './board/DailyFocus';

interface Props {
  projects: Project[];
  setStatus: (pid: string, tid: string, status: StatusKey) => void;
  setRemark: (pid: string, tid: string, remark: string) => void;
  highlightId: string | null;
  showFocus: boolean;
  onJump: (taskId: string) => void;
  today: string;
  reminderLeadDays: number;
  query: string;
}

export default function Dashboard({ projects, setStatus, setRemark, highlightId, showFocus, onJump, today, reminderLeadDays, query }: Props) {
  const tableProjects = filterBoard(projects, query);
  return (
    <div className="flex gap-5">
      <div className="min-w-0 flex-1 space-y-4">
        <StatCards projects={projects} />
        <TrackingTable projects={tableProjects} setStatus={setStatus} setRemark={setRemark} highlightId={highlightId} />
      </div>
      {showFocus && (
        <div className="w-[300px] shrink-0">
          <div className="sticky top-0 space-y-4">
            <DailyFocus projects={projects} onJump={onJump} today={today} reminderLeadDays={reminderLeadDays} />
          </div>
        </div>
      )}
    </div>
  );
}
