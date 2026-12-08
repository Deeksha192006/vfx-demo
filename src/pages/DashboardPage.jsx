import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Inbox,
  PlusCircle,
  Sparkles,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { CATEGORIES, PRIORITIES, ROLES } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { isTaskNew, isTaskOverdue, timeAgo } from '../utils/formatters';
import { AvailabilityBadge, PriorityBadge, StatusBadge, UserAvatar } from '../components/Badges';

export function DashboardPage({ onNavigate, onSelectTask }) {
  const {
    state,
    currentUser,
    staffUsers,
    getUserById,
    getActiveTaskCountForUser,
    toggleStaffAvailability,
    switchUser,
  } = useApp();

  const tasks = state.tasks;
  const totalTasks = tasks.length;
  const newTasks = tasks.filter((t) => isTaskNew(t)).length;
  const unassignedTasks = tasks.filter((t) => t.status === 'Unassigned').length;
  const assignedTasks = tasks.filter(
    (t) => t.status === 'Assigned' || t.status === 'Accepted'
  ).length;
  const inProgressTasks = tasks.filter(
    (t) => t.status === 'In Progress' || t.status === 'Reopened'
  ).length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const overdueTasks = tasks.filter((t) => isTaskOverdue(t)).length;

  const canManageAvailability =
    currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.SUPERVISOR;

  const kpiCards = [
    {
      label: 'Total Tasks',
      value: totalTasks,
      sub: 'All studio tickets',
      icon: ClipboardList,
      color: 'text-blue-700 bg-blue-50 border-blue-200',
    },
    {
      label: 'New Tasks',
      value: newTasks,
      sub: 'Reported < 24h / open',
      icon: Sparkles,
      color: 'text-sky-700 bg-sky-50 border-sky-200',
    },
    {
      label: 'Unassigned',
      value: unassignedTasks,
      sub: 'Needs supervisor',
      icon: UserX,
      color: 'text-slate-700 bg-slate-100 border-slate-300',
    },
    {
      label: 'Assigned',
      value: assignedTasks,
      sub: 'Assigned / Accepted',
      icon: UserCheck,
      color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    },
    {
      label: 'In Progress',
      value: inProgressTasks,
      sub: 'Active on floor',
      icon: Clock,
      color: 'text-amber-700 bg-amber-50 border-amber-200',
    },
    {
      label: 'Completed',
      value: completedTasks,
      sub: 'Verified with proof',
      icon: CheckCircle2,
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Overdue',
      value: overdueTasks,
      sub: 'Past SLA target',
      icon: AlertTriangle,
      color: 'text-red-700 bg-red-50 border-red-200',
    },
  ];

  // Category distribution
  const categoryStats = CATEGORIES.map((cat) => {
    const count = tasks.filter((t) => t.category === cat).length;
    const done = tasks.filter((t) => t.category === cat && t.status === 'Completed').length;
    return { cat, count, done };
  });
  const maxCategoryCount = Math.max(1, ...categoryStats.map((c) => c.count));

  // Priority breakdown
  const priorityStats = PRIORITIES.map((p) => ({
    priority: p,
    count: tasks.filter((t) => t.priority === p).length,
    active: tasks.filter((t) => t.priority === p && t.status !== 'Completed').length,
  }));

  const availableStaffCount = staffUsers.filter((s) => s.availability === 'Available').length;

  return (
    <div className="space-y-6">
      {/* Hero / Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 p-5 text-white shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-semibold tracking-wide uppercase">
            <span>What&apos;s Next Infotech • Mobile App Interactive Demo</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            VFX Studio Facility &amp; Team Operations
          </h1>
          <p className="max-w-2xl text-xs text-blue-100 sm:text-sm">
            Logged in as <span className="font-semibold text-white">{currentUser.name}</span> (
            {currentUser.role}). Report studio issues, test automatic specialist routing, verify
            before/after photo proof, and coordinate via live team chat.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
          >
            <PlusCircle className="h-4 w-4" />
            Report Studio Issue
          </button>
          <button
            type="button"
            onClick={() => onNavigate('mytasks')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            Open My Tasks
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 7 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate('monitoring')}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border ${card.color}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                  {card.value}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">{card.sub}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Charts + Statistics Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Tasks by Category Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Task Distribution by Category</h2>
              <p className="text-xs text-slate-500">
                Total reported vs completed tasks across facility trades
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Full Reports →
            </button>
          </div>

          <div className="space-y-3.5">
            {categoryStats.map(({ cat, count, done }) => {
              const totalPct = Math.round((count / maxCategoryCount) * 100);
              const donePct = count > 0 ? Math.round((done / count) * 100) : 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{cat}</span>
                    <span className="font-mono text-slate-500">
                      {done}/{count} completed ({donePct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="flex h-full rounded-full bg-blue-100 transition-all duration-500"
                      style={{ width: `${Math.max(count > 0 ? 8 : 0, totalPct)}%` }}
                    >
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-500"
                        style={{ width: `${donePct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status & Priority Donut / Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900">Priority &amp; SLA Health</h2>
          <p className="mb-4 text-xs text-slate-500">Active workload by urgency level</p>

          <div className="space-y-3">
            {priorityStats.map((item) => (
              <div
                key={item.priority}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <PriorityBadge priority={item.priority} />
                  <span className="text-xs text-slate-500">{item.active} active</span>
                </div>
                <span className="font-mono text-sm font-bold text-slate-900">{item.count}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-blue-900">Completion Rate</span>
              <span className="font-mono font-bold text-blue-700">
                {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-blue-600"
                style={{
                  width: `${totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Staff Availability + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Staff Availability */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Staff Availability ({availableStaffCount}/{staffUsers.length} Available)
                </h2>
                <p className="text-xs text-slate-500">
                  Auto-assignment routes new issues to Available specialists with fewest active tasks
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {staffUsers.map((staff) => {
              const activeCount = getActiveTaskCountForUser(staff.id);
              const canEdit = canManageAvailability || currentUser.id === staff.id;
              return (
                <div
                  key={staff.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar user={staff} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-xs font-bold text-slate-900">{staff.name}</p>
                        <button
                          type="button"
                          onClick={() => switchUser(staff.id)}
                          className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 hover:bg-blue-50"
                          title="Switch demo view to this technician"
                        >
                          Impersonate
                        </button>
                      </div>
                      <p className="truncate text-[11px] text-slate-500">
                        {staff.specialty} • {activeCount} active task{activeCount === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {canEdit ? (
                      <select
                        value={staff.availability}
                        onChange={(e) => toggleStaffAvailability(staff.id, e.target.value)}
                        aria-label={`Availability for ${staff.name}`}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
                      >
                        <option value="Available">Available</option>
                        <option value="Busy">Busy</option>
                        <option value="Off Duty">Off Duty</option>
                      </select>
                    ) : (
                      <AvailabilityBadge availability={staff.availability} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity + Priority Tasks */}
        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">Recent Studio Activity</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('monitoring')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                View All →
              </button>
            </div>

            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {state.activityLogs.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3"
                >
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">
                      {log.action}
                    </span>
                    <p className="mt-1 text-xs text-slate-700">{log.detail}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-[11px] text-slate-400">{timeAgo(log.timestamp)}</span>
                    {log.taskId && (
                      <button
                        type="button"
                        onClick={() => onSelectTask(log.taskId)}
                        className="font-mono text-[11px] font-semibold text-blue-600 hover:underline"
                      >
                        {log.taskId}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Open Tasks needing attention */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Inbox className="h-4 w-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">Attention Queue</h2>
              </div>
              <span className="text-xs text-slate-500">Click any task to inspect</span>
            </div>
            <div className="space-y-2">
              {tasks
                .filter((t) => t.status !== 'Completed')
                .slice(0, 4)
                .map((task) => {
                  const assignee = getUserById(task.assignedTo);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onSelectTask(task.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-left transition hover:border-blue-300 hover:bg-blue-50/30"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-blue-700">
                            {task.id}
                          </span>
                          <StatusBadge status={task.status} overdue={isTaskOverdue(task)} />
                        </div>
                        <p className="mt-1 truncate text-xs font-medium text-slate-800">
                          {task.location} — {task.description}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium text-slate-500">
                        {assignee ? assignee.name : 'Unassigned'}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
