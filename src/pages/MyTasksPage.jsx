import { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  Play,
  UserCheck,
} from 'lucide-react';
import { ROLES } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { formatDateTime, isTaskOverdue, timeAgo } from '../utils/formatters';
import {
  AvailabilityBadge,
  CategoryBadge,
  PriorityBadge,
  StatusBadge,
  UserAvatar,
} from '../components/Badges';

export function MyTasksPage({ onSelectTask }) {
  const {
    state,
    currentUser,
    staffUsers,
    getUserById,
    acceptTask,
    startWorkTask,
    switchUser,
    toggleStaffAvailability,
  } = useApp();

  const [tab, setTab] = useState('active'); // 'active' | 'history' | 'all'

  const scopedTasks = useMemo(() => {
    if (currentUser.role === ROLES.STAFF) {
      return state.tasks.filter((t) => t.assignedTo === currentUser.id);
    }
    if (currentUser.role === ROLES.EMPLOYEE) {
      return state.tasks.filter((t) => t.reportedBy === currentUser.id);
    }
    // Admin & Supervisor see all active floor tasks in My Tasks or can switch
    return state.tasks;
  }, [state.tasks, currentUser]);

  const filteredTasks = useMemo(() => {
    if (tab === 'active') return scopedTasks.filter((t) => t.status !== 'Completed');
    if (tab === 'history') return scopedTasks.filter((t) => t.status === 'Completed');
    return scopedTasks;
  }, [scopedTasks, tab]);

  const activeCount = scopedTasks.filter((t) => t.status !== 'Completed').length;
  const completedCount = scopedTasks.filter((t) => t.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* Header & Staff Quick Switch */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">
              {currentUser.role === ROLES.EMPLOYEE ? 'My Reported Issues' : 'My Tasks'}
            </h1>
            {currentUser.role === ROLES.STAFF && (
              <AvailabilityBadge availability={currentUser.availability} />
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            {currentUser.role === ROLES.STAFF
              ? `Showing tasks assigned to ${currentUser.name} (${currentUser.specialty}). Accept, start work, add notes, and submit after-photo proof.`
              : currentUser.role === ROLES.EMPLOYEE
              ? `Tracking issues reported by ${currentUser.name}. Open any completed ticket to compare Before & After photos.`
              : `Viewing studio task cards as ${currentUser.role}. Click any task to inspect or complete with photo proof.`}
          </p>
        </div>

        {currentUser.role === ROLES.STAFF && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">My Status:</span>
            <select
              value={currentUser.availability}
              onChange={(e) => toggleStaffAvailability(currentUser.id, e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
            >
              <option value="Available">Available</option>
              <option value="Busy">Busy</option>
              <option value="Off Duty">Off Duty</option>
            </select>
          </div>
        )}
      </div>

      {/* Quick Staff Switcher Strip for Easy Client Demo */}
      <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-blue-900">
            Quick Technician Queue Switcher (Demo Helper)
          </span>
          <span className="text-[11px] text-blue-700">
            Click a staff member to inspect their assigned mobile task queue
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {staffUsers.map((st) => {
            const count = state.tasks.filter(
              (t) => t.assignedTo === st.id && t.status !== 'Completed'
            ).length;
            const active = currentUser.id === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => switchUser(st.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                    : 'border-blue-200 bg-white text-slate-700 hover:border-blue-400'
                }`}
              >
                <span>{st.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'active', label: `Active Queue (${activeCount})` },
          { id: 'history', label: `Task History / Completed (${completedCount})` },
          { id: 'all', label: `All (${scopedTasks.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === item.id
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Task Cards Grid */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No tasks in this view for {currentUser.name}.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Report a new issue or switch technicians above to inspect active assignments.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredTasks.map((task) => {
            const assignee = getUserById(task.assignedTo);
            const reporter = getUserById(task.reportedBy);
            const overdue = isTaskOverdue(task);
            const canAct =
              task.status !== 'Completed' &&
              (currentUser.role === ROLES.ADMIN ||
                currentUser.role === ROLES.SUPERVISOR ||
                (currentUser.role === ROLES.STAFF && task.assignedTo === currentUser.id));

            return (
              <div
                key={task.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-2xs transition hover:shadow-md ${
                  overdue ? 'border-red-300 ring-1 ring-red-100' : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-blue-700 px-2 py-0.5 font-mono text-xs font-bold text-white">
                        {task.id}
                      </span>
                      <PriorityBadge priority={task.priority} />
                    </div>
                    <StatusBadge status={task.status} overdue={overdue} />
                  </div>

                  {/* Category + Location */}
                  <div className="space-y-1.5">
                    <CategoryBadge category={task.category} />
                    <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-2.5 py-1.5">
                      <MapPin className="h-4 w-4 shrink-0 text-blue-600" />
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wide text-blue-700">
                          Work Location
                        </span>
                        <span className="block truncate text-xs font-bold text-slate-900">
                          {task.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="line-clamp-3 text-xs leading-relaxed text-slate-600">
                    {task.description}
                  </p>

                  {/* Photo Thumbnail Preview */}
                  {(task.beforePhoto || task.afterPhoto) && (
                    <div className="grid grid-cols-2 gap-2">
                      {task.beforePhoto && (
                        <div className="relative overflow-hidden rounded-lg border border-slate-200">
                          <img
                            src={task.beforePhoto}
                            alt="Before"
                            className="h-20 w-full object-cover"
                          />
                          <span className="absolute bottom-1 left-1 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            Before
                          </span>
                        </div>
                      )}
                      {task.afterPhoto && (
                        <div className="relative overflow-hidden rounded-lg border border-emerald-300">
                          <img
                            src={task.afterPhoto}
                            alt="After proof"
                            className="h-20 w-full object-cover"
                          />
                          <span className="absolute bottom-1 left-1 rounded bg-emerald-700/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            After Proof
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        Reported {timeAgo(task.reportedAt)}
                      </span>
                      <span className="text-[11px]">{formatDateTime(task.reportedAt)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Assigned:</span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                        <UserAvatar user={assignee} size="xs" />
                        {assignee ? assignee.name : 'Unassigned'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Reporter:</span>
                      <span className="font-medium text-slate-700">
                        {reporter?.name || 'Staff'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {canAct && (task.status === 'Assigned' || task.status === 'Reopened') && (
                    <button
                      type="button"
                      onClick={() => acceptTask(task.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Accept
                    </button>
                  )}

                  {canAct && ['Assigned', 'Accepted', 'Reopened'].includes(task.status) && (
                    <button
                      type="button"
                      onClick={() => startWorkTask(task.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Start Work
                    </button>
                  )}

                  {canAct && task.status === 'In Progress' && (
                    <button
                      type="button"
                      onClick={() => onSelectTask(task.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Upload Proof &amp; Complete
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectTask(task.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {task.status === 'Completed' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        View Proof
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
