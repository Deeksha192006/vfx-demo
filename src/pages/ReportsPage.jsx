import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  Users,
} from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { getResolutionHours, isTaskOverdue } from '../utils/formatters';
import { UserAvatar } from '../components/Badges';

export function ReportsPage({ onSelectTask }) {
  const { state, staffUsers } = useApp();

  const [dateRange, setDateRange] = useState('all'); // all | today | 7d | 30d | custom
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredTasks = useMemo(() => {
    const now = Date.now();
    return state.tasks.filter((t) => {
      const created = new Date(t.reportedAt).getTime();
      if (dateRange === 'today') {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return created >= d.getTime();
      }
      if (dateRange === '7d') return created >= now - 7 * 24 * 3600 * 1000;
      if (dateRange === '30d') return created >= now - 30 * 24 * 3600 * 1000;
      if (dateRange === 'custom') {
        if (startDate && created < new Date(startDate).getTime()) return false;
        if (endDate) {
          const endMs = new Date(endDate).getTime() + 24 * 3600 * 1000 - 1;
          if (created > endMs) return false;
        }
      }
      return true;
    });
  }, [state.tasks, dateRange, startDate, endDate]);

  const completedTasks = filteredTasks.filter((t) => t.status === 'Completed');
  const overdueTasks = filteredTasks.filter((t) => isTaskOverdue(t));

  const avgResolutionHours = useMemo(() => {
    const durations = completedTasks
      .map((t) => getResolutionHours(t))
      .filter((v) => v !== null);
    if (durations.length === 0) return '—';
    const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
    return `${avg.toFixed(1)} hrs`;
  }, [completedTasks]);

  const byCategory = CATEGORIES.map((cat) => {
    const list = filteredTasks.filter((t) => t.category === cat);
    const done = list.filter((t) => t.status === 'Completed');
    const overdue = list.filter((t) => isTaskOverdue(t));
    const durations = done.map((t) => getResolutionHours(t)).filter((v) => v !== null);
    const avg =
      durations.length > 0
        ? `${(durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(1)}h`
        : '—';
    return { cat, total: list.length, done: done.length, overdue: overdue.length, avg };
  });

  const byEmployee = staffUsers.map((st) => {
    const list = filteredTasks.filter((t) => t.assignedTo === st.id);
    const active = list.filter((t) => t.status !== 'Completed');
    const done = list.filter((t) => t.status === 'Completed');
    const overdue = active.filter((t) => isTaskOverdue(t));
    const durations = done.map((t) => getResolutionHours(t)).filter((v) => v !== null);
    const avg =
      durations.length > 0
        ? `${(durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(1)}h`
        : '—';
    return {
      user: st,
      total: list.length,
      active: active.length,
      done: done.length,
      overdue: overdue.length,
      avg,
    };
  });

  const handleExportCsv = () => {
    const headers = ['TaskID', 'Category', 'Location', 'Priority', 'Status', 'ReportedAt', 'CompletedAt'];
    const rows = filteredTasks.map((t) => [
      t.id,
      `"${t.category}"`,
      `"${t.location}"`,
      t.priority,
      t.status,
      t.reportedAt,
      t.completedAt || '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatsnext-facility-report-${dateRange}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Facility Operations Reports &amp; SLA Analytics
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            Evaluate tasks by category, employee performance, resolution speed, overdue trends, and
            staff workload.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <Download className="h-4 w-4" />
          Export CSV Report
        </button>
      </div>

      {/* Date Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <span className="text-xs font-bold text-slate-500 mr-1">Date Filter:</span>
        {[
          { id: 'all', label: 'All Time' },
          { id: 'today', label: 'Today' },
          { id: '7d', label: 'Last 7 Days' },
          { id: '30d', label: 'Last 30 Days' },
          { id: 'custom', label: 'Custom Range' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setDateRange(opt.id)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              dateRange === opt.id
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {opt.label}
          </button>
        ))}

        {dateRange === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 pl-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
            />
          </div>
        )}
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Filtered Tasks</span>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{filteredTasks.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Completed Tasks</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">{completedTasks.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Overdue Tasks</span>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-red-600">{overdueTasks.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Avg Resolution Time</span>
            <Clock className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-indigo-700">{avgResolutionHours}</p>
        </div>
      </div>

      {/* Tasks by Category & Tasks by Employee */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Tasks by Category */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="mb-4 text-sm font-bold text-slate-900">Tasks by Category</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="pb-2">Category</th>
                  <th className="pb-2 text-center">Total</th>
                  <th className="pb-2 text-center">Completed</th>
                  <th className="pb-2 text-center">Overdue</th>
                  <th className="pb-2 text-right">Avg Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {byCategory.map((row) => (
                  <tr key={row.cat}>
                    <td className="py-2.5 font-semibold text-slate-800">{row.cat}</td>
                    <td className="py-2.5 text-center font-mono">{row.total}</td>
                    <td className="py-2.5 text-center font-mono text-emerald-700">{row.done}</td>
                    <td className="py-2.5 text-center font-mono text-red-600">{row.overdue}</td>
                    <td className="py-2.5 text-right font-mono text-slate-600">{row.avg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tasks by Employee & Staff Workload */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Tasks by Employee &amp; Staff Workload
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="pb-2">Technician</th>
                  <th className="pb-2 text-center">Active</th>
                  <th className="pb-2 text-center">Completed</th>
                  <th className="pb-2 text-center">Overdue</th>
                  <th className="pb-2 text-right">Avg Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {byEmployee.map((row) => (
                  <tr key={row.user.id}>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <UserAvatar user={row.user} size="xs" />
                        <div>
                          <p className="font-semibold text-slate-800">{row.user.name}</p>
                          <p className="text-[10px] text-slate-500">{row.user.specialty}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 text-center font-mono font-bold text-blue-700">
                      {row.active}
                    </td>
                    <td className="py-2.5 text-center font-mono text-emerald-700">{row.done}</td>
                    <td className="py-2.5 text-center font-mono text-red-600">{row.overdue}</td>
                    <td className="py-2.5 text-right font-mono text-slate-600">{row.avg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Overdue & Completed Drilldown Lists */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="mb-3 text-sm font-bold text-red-700">
            Overdue Tasks ({overdueTasks.length})
          </h2>
          {overdueTasks.length === 0 ? (
            <p className="text-xs text-slate-400">Zero overdue tasks in selected date range.</p>
          ) : (
            <div className="space-y-2">
              {overdueTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTask(t.id)}
                  className="flex w-full items-center justify-between rounded-xl border border-red-100 bg-red-50/50 px-3 py-2 text-left text-xs hover:bg-red-50"
                >
                  <div>
                    <span className="font-mono font-bold text-red-700">{t.id}</span> •{' '}
                    <span className="font-semibold text-slate-800">{t.location}</span>
                    <p className="text-[11px] text-slate-600">{t.category}</p>
                  </div>
                  <span className="font-semibold text-red-700">{t.priority}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="mb-3 text-sm font-bold text-emerald-700">
            Recently Completed Tasks ({completedTasks.length})
          </h2>
          {completedTasks.length === 0 ? (
            <p className="text-xs text-slate-400">No completed tasks in selected date range.</p>
          ) : (
            <div className="space-y-2">
              {completedTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTask(t.id)}
                  className="flex w-full items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/40 px-3 py-2 text-left text-xs hover:bg-emerald-50"
                >
                  <div>
                    <span className="font-mono font-bold text-emerald-800">{t.id}</span> •{' '}
                    <span className="font-semibold text-slate-800">{t.location}</span>
                    <p className="text-[11px] text-slate-600">{t.category}</p>
                  </div>
                  <span className="font-mono font-semibold text-emerald-700">
                    {getResolutionHours(t)}h
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
