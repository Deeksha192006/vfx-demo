import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Filter,
  History,
  Image as ImageIcon,
  RotateCcw,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import { CATEGORIES, PRIORITIES, TASK_STATUSES } from '../data/seedData';
import { useApp } from '../context/AppContext';
import {
  formatDateTime,
  formatOverdueDuration,
  isTaskOverdue,
  timeAgo,
} from '../utils/formatters';
import {
  AvailabilityBadge,
  CategoryBadge,
  PriorityBadge,
  StatusBadge,
  UserAvatar,
} from '../components/Badges';

export function SupervisorMonitoringPage({ onSelectTask }) {
  const {
    state,
    staffUsers,
    getUserById,
    assignTaskManually,
    reopenTask,
  } = useApp();

  const [subTab, setSubTab] = useState('all'); // 'all' | 'overdue' | 'history' | 'workload' | 'activity'
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [staffFilter, setStaffFilter] = useState('ALL');
  const [reopenTarget, setReopenTarget] = useState(null);
  const [reopenReason, setReopenReason] = useState('');

  const filteredTasks = useMemo(() => {
    return state.tasks.filter((t) => {
      if (subTab === 'overdue' && !isTaskOverdue(t)) return false;
      if (subTab === 'history' && t.status !== 'Completed') return false;
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
      if (categoryFilter !== 'ALL' && t.category !== categoryFilter) return false;
      if (staffFilter === 'UNASSIGNED' && t.assignedTo) return false;
      if (staffFilter !== 'ALL' && staffFilter !== 'UNASSIGNED' && t.assignedTo !== staffFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matches =
          t.id.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [
    state.tasks,
    subTab,
    statusFilter,
    priorityFilter,
    categoryFilter,
    staffFilter,
    search,
  ]);

  const overdueCount = state.tasks.filter((t) => isTaskOverdue(t)).length;
  const completedCount = state.tasks.filter((t) => t.status === 'Completed').length;

  const handleQuickReopen = (e) => {
    e.preventDefault();
    if (!reopenTarget || !reopenReason.trim()) return;
    reopenTask(reopenTarget, reopenReason);
    setReopenTarget(null);
    setReopenReason('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Supervisor Task Monitoring</h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            Monitor all VFX studio tickets, assign/reassign technicians, inspect completion photo
            proof, reopen unsatisfactory work, and track staff workload.
          </p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'all', label: `All Tasks (${state.tasks.length})`, icon: Filter },
          { id: 'overdue', label: `Overdue Review (${overdueCount})`, icon: AlertTriangle },
          { id: 'history', label: `Task History & Proof (${completedCount})`, icon: CheckCircle2 },
          { id: 'workload', label: 'Staff Workload', icon: Users },
          { id: 'activity', label: 'Activity History', icon: History },
        ].map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Filters for Task Views */}
      {['all', 'overdue', 'history'].includes(subTab) && (
        <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, location, issue..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={staffFilter}
            onChange={(e) => setStaffFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Assigned Staff</option>
            <option value="UNASSIGNED">Unassigned Only</option>
            {staffUsers.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Task Table / Responsive Cards */}
      {['all', 'overdue', 'history'].includes(subTab) && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Location &amp; Issue</th>
                  <th className="px-4 py-3">Priority / Status</th>
                  <th className="px-4 py-3">Assigned Staff</th>
                  <th className="px-4 py-3">Proof</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-400">
                      No tasks match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => {
                    const assignee = getUserById(task.assignedTo);
                    const overdue = isTaskOverdue(task);
                    return (
                      <tr
                        key={task.id}
                        className={`transition hover:bg-slate-50/80 ${
                          overdue ? 'bg-red-50/25' : ''
                        }`}
                      >
                        <td className="px-4 py-3.5 align-top">
                          <button
                            type="button"
                            onClick={() => onSelectTask(task.id)}
                            className="font-mono text-xs font-bold text-blue-700 hover:underline"
                          >
                            {task.id}
                          </button>
                          <div className="mt-1">
                            <CategoryBadge category={task.category} />
                          </div>
                          <p className="mt-1 text-[11px] text-slate-400">
                            {timeAgo(task.reportedAt)}
                          </p>
                        </td>

                        <td className="max-w-xs px-4 py-3.5 align-top">
                          <p className="font-semibold text-slate-900">{task.location}</p>
                          <p className="mt-0.5 line-clamp-2 text-slate-600">{task.description}</p>
                          {overdue && (
                            <p className="mt-1 text-[11px] font-semibold text-red-600">
                              Overdue by {formatOverdueDuration(task.dueAt)}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3.5 align-top space-y-1.5">
                          <div>
                            <PriorityBadge priority={task.priority} />
                          </div>
                          <div>
                            <StatusBadge status={task.status} overdue={overdue} />
                          </div>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          {task.status !== 'Completed' ? (
                            <div className="flex items-center gap-2">
                              <UserAvatar user={assignee} size="xs" />
                              <select
                                value={task.assignedTo || ''}
                                onChange={(e) => {
                                  if (e.target.value) {
                                    assignTaskManually(task.id, e.target.value);
                                  }
                                }}
                                aria-label={`Assign staff for ${task.id}`}
                                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                              >
                                <option value="">Unassigned...</option>
                                {staffUsers.map((st) => (
                                  <option key={st.id} value={st.id}>
                                    {st.name} ({st.specialty})
                                  </option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <UserAvatar user={assignee} size="xs" />
                              <span className="font-semibold text-slate-800">
                                {assignee?.name || 'Staff'}
                              </span>
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          {task.afterPhoto ? (
                            <button
                              type="button"
                              onClick={() => onSelectTask(task.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              <ImageIcon className="h-3.5 w-3.5" />
                              Before &amp; After
                            </button>
                          ) : task.beforePhoto ? (
                            <span className="text-[11px] text-slate-500">Before attached</span>
                          ) : (
                            <span className="text-[11px] text-slate-400">None</span>
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-right align-top">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSelectTask(task.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Inspect
                            </button>
                            {task.status === 'Completed' && (
                              <button
                                type="button"
                                onClick={() => setReopenTarget(task.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reopen
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile / Tablet Card View */}
          <div className="divide-y divide-slate-100 lg:hidden">
            {filteredTasks.map((task) => {
              const assignee = getUserById(task.assignedTo);
              const overdue = isTaskOverdue(task);
              return (
                <div key={task.id} className="space-y-2.5 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-blue-700">{task.id}</span>
                    <StatusBadge status={task.status} overdue={overdue} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <CategoryBadge category={task.category} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <p className="text-sm font-bold text-slate-900">{task.location}</p>
                  <p className="text-xs text-slate-600">{task.description}</p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <UserAvatar user={assignee} size="xs" />
                      <span>{assignee?.name || 'Unassigned'}</span>
                    </div>
                    <div className="flex gap-2">
                      {task.status !== 'Completed' && (
                        <button
                          type="button"
                          onClick={() => onSelectTask(task.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          Assign / View
                        </button>
                      )}
                      {task.status === 'Completed' && (
                        <button
                          type="button"
                          onClick={() => onSelectTask(task.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white"
                        >
                          View Proof
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Staff Workload View */}
      {subTab === 'workload' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {staffUsers.map((staff) => {
            const assigned = state.tasks.filter((t) => t.assignedTo === staff.id);
            const active = assigned.filter((t) => t.status !== 'Completed');
            const completed = assigned.filter((t) => t.status === 'Completed');
            const overdue = active.filter((t) => isTaskOverdue(t));
            const loadPct = Math.min(100, active.length * 25);

            return (
              <div
                key={staff.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar user={staff} size="md" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{staff.name}</p>
                      <p className="text-xs text-slate-500">{staff.specialty}</p>
                    </div>
                  </div>
                  <AvailabilityBadge availability={staff.availability} />
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                  <div>
                    <p className="text-lg font-extrabold text-blue-700">{active.length}</p>
                    <p className="text-[11px] text-slate-500">Active</p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-emerald-700">{completed.length}</p>
                    <p className="text-[11px] text-slate-500">Completed</p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-red-600">{overdue.length}</p>
                    <p className="text-[11px] text-slate-500">Overdue</p>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="font-medium text-slate-500">Current Capacity Load</span>
                    <span className="font-semibold text-slate-700">{loadPct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        loadPct >= 75
                          ? 'bg-red-500'
                          : loadPct >= 50
                          ? 'bg-amber-500'
                          : 'bg-blue-600'
                      }`}
                      style={{ width: `${loadPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Activity History View */}
      {subTab === 'activity' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="mb-4 text-sm font-bold text-slate-900">
            Complete Studio Audit &amp; Activity Log
          </h2>
          <div className="divide-y divide-slate-100">
            {state.activityLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 border border-blue-200">
                    {log.action}
                  </span>
                  <span className="text-slate-700">{log.detail}</span>
                </div>
                <div className="flex items-center gap-3">
                  {log.taskId && (
                    <button
                      type="button"
                      onClick={() => onSelectTask(log.taskId)}
                      className="font-mono font-semibold text-blue-600 hover:underline"
                    >
                      {log.taskId}
                    </button>
                  )}
                  <span className="text-slate-400">{formatDateTime(log.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reopen Modal */}
      {reopenTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleQuickReopen}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-rose-700">
              <RotateCcw className="h-5 w-5" />
              <h3 className="text-base font-bold">Reopen Task {reopenTarget}</h3>
            </div>
            <p className="text-xs text-slate-600">
              Reopening returns the task to the assigned technician and notifies both the technician
              and original reporter.
            </p>
            <textarea
              rows={3}
              required
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="Explain why the completed work was unsatisfactory..."
              className="w-full rounded-xl border border-slate-300 p-3 text-xs focus:border-rose-500 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setReopenTarget(null);
                  setReopenReason('');
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm Reopen
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
