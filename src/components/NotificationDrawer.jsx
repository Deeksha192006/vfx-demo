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
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { timeAgo } from '../utils/formatters';

function getNotificationIcon(type) {
  switch (type) {
    case 'task_overdue':
      return { Icon: AlertTriangle, cls: 'bg-red-50 text-red-600' };
    case 'task_completed':
      return { Icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-600' };
    case 'task_reopened':
      return { Icon: RotateCcw, cls: 'bg-rose-50 text-rose-600' };
    case 'task_accepted':
      return { Icon: UserCheck, cls: 'bg-indigo-50 text-indigo-600' };
    case 'task_started':
      return { Icon: Play, cls: 'bg-amber-50 text-amber-600' };
    case 'new_message':
      return { Icon: MessageSquare, cls: 'bg-sky-50 text-sky-600' };
    default:
      return { Icon: ClipboardList, cls: 'bg-blue-50 text-blue-600' };
  }
}

export function NotificationDrawer({ open, onClose, onSelectTask, onSelectChat }) {
  const {
    currentUser,
    userNotifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    triggerOverdueCheck,
  } = useApp();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Notification Center</h3>
              <p className="text-xs text-slate-500">
                {unreadNotificationCount} unread for {currentUser.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-2.5">
          <button
            type="button"
            onClick={triggerOverdueCheck}
            className="text-xs font-semibold text-amber-700 hover:text-amber-800"
          >
            + Simulate Overdue Alert
          </button>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
        </div>

        <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
          {userNotifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              No notifications for this role yet.
            </div>
          ) : (
            userNotifications.map((notif) => {
              const isUnread = !notif.readBy.includes(currentUser.id);
              const { Icon, cls } = getNotificationIcon(notif.type);
              return (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(notif.id);
                    if (notif.taskId) {
                      onSelectTask(notif.taskId);
                      onClose();
                    } else if (notif.chatId) {
                      onSelectChat(notif.chatId);
                      onClose();
                    }
                  }}
                  className={`flex w-full items-start gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50 ${
                    isUnread ? 'bg-blue-50/40' : 'bg-white'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cls}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {notif.title}
                      </p>
                      {isUnread && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{notif.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{timeAgo(notif.createdAt)}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
