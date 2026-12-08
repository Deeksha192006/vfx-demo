import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  Play,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTime, timeAgo } from '../utils/formatters';

const TYPE_META = {
  new_task: { label: 'New Task Reported', icon: ClipboardList, badge: 'bg-blue-50 text-blue-700' },
  auto_assigned: { label: 'Task Assigned', icon: UserCheck, badge: 'bg-indigo-50 text-indigo-700' },
  task_accepted: { label: 'Task Accepted', icon: UserCheck, badge: 'bg-sky-50 text-sky-700' },
  task_started: { label: 'Task Started', icon: Play, badge: 'bg-amber-50 text-amber-700' },
  task_completed: { label: 'Task Completed', icon: CheckCircle2, badge: 'bg-emerald-50 text-emerald-700' },
  task_reopened: { label: 'Task Reopened', icon: RotateCcw, badge: 'bg-rose-50 text-rose-700' },
  task_overdue: { label: 'Task Overdue', icon: AlertTriangle, badge: 'bg-red-50 text-red-700' },
  new_message: { label: 'New Chat Message', icon: MessageSquare, badge: 'bg-cyan-50 text-cyan-700' },
};

export function NotificationsPage({ onSelectTask, onSelectChat }) {
  const {
    currentUser,
    userNotifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    triggerOverdueCheck,
  } = useApp();

  const [filterType, setFilterType] = useState('ALL'); // ALL | UNREAD | task_overdue | new_message

  const filtered = userNotifications.filter((n) => {
    if (filterType === 'UNREAD') return !n.readBy.includes(currentUser.id);
    if (filterType !== 'ALL') return n.type === filterType;
    return true;
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">In-App Notification Center</h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            Real-time alerts for new reports, auto-assignments, acceptances, completions,
            reopenings, overdue SLAs, and chat messages.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={triggerOverdueCheck}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Simulate Overdue Alert
          </button>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark All Read ({unreadNotificationCount})
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ALL', label: `All (${userNotifications.length})` },
          { id: 'UNREAD', label: `Unread (${unreadNotificationCount})` },
          { id: 'task_overdue', label: 'Overdue Alerts' },
          { id: 'task_completed', label: 'Completions' },
          { id: 'new_message', label: 'Chat Messages' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterType(tab.id)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              filterType === tab.id
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Bell className="mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">No notifications in this filter</p>
          </div>
        ) : (
          filtered.map((notif) => {
            const isUnread = !notif.readBy.includes(currentUser.id);
            const meta = TYPE_META[notif.type] || TYPE_META.new_task;
            const Icon = meta.icon;

            return (
              <div
                key={notif.id}
                onClick={() => {
                  markNotificationRead(notif.id);
                  if (notif.taskId) onSelectTask(notif.taskId);
                  else if (notif.chatId) onSelectChat(notif.chatId);
                }}
                className={`flex cursor-pointer items-start justify-between gap-4 p-4 transition hover:bg-slate-50 ${
                  isUnread ? 'bg-blue-50/40' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.badge}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{notif.title}</span>
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${meta.badge}`}>
                        {meta.label}
                      </span>
                      {isUnread && (
                        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{notif.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {formatDateTime(notif.createdAt)} • {timeAgo(notif.createdAt)}
                    </p>
                  </div>
                </div>

                {(notif.taskId || notif.chatId) && (
                  <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {notif.taskId ? `Open ${notif.taskId}` : 'Open Chat'}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
