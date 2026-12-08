import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Droplets,
  Fan,
  Monitor,
  RotateCcw,
  Sparkles,
  UserCheck,
  Wrench,
  Zap,
} from 'lucide-react';

export function StatusBadge({ status, overdue = false }) {
  const styles = {
    New: 'bg-sky-50 text-sky-700 border-sky-200',
    Unassigned: 'bg-slate-100 text-slate-700 border-slate-300',
    Assigned: 'bg-blue-50 text-blue-700 border-blue-200',
    Accepted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
    Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Reopened: 'bg-rose-50 text-rose-700 border-rose-200',
    Upcoming: 'bg-blue-50 text-blue-700 border-blue-200',
    Overdue: 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
          styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
        }`}
      >
        {status === 'Completed' && <CheckCircle2 className="h-3 w-3" />}
        {status === 'In Progress' && <Clock className="h-3 w-3" />}
        {status === 'Reopened' && <RotateCcw className="h-3 w-3" />}
        {status === 'Accepted' && <UserCheck className="h-3 w-3" />}
        {status}
      </span>
      {overdue && status !== 'Completed' && (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
          <AlertTriangle className="h-3 w-3" />
          Overdue
        </span>
      )}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const styles = {
    Low: 'bg-slate-100 text-slate-600 border-slate-200',
    Medium: 'bg-blue-50 text-blue-700 border-blue-200',
    High: 'bg-orange-50 text-orange-700 border-orange-200',
    Urgent: 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${
        styles[priority] || styles.Medium
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          priority === 'Urgent'
            ? 'bg-red-600'
            : priority === 'High'
            ? 'bg-orange-500'
            : priority === 'Medium'
            ? 'bg-blue-600'
            : 'bg-slate-400'
        }`}
      />
      {priority}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const icons = {
    Cleaning: Sparkles,
    Electrical: Zap,
    'AC Maintenance': Fan,
    Plumbing: Droplets,
    'IT Support': Monitor,
    'General Maintenance': Wrench,
  };
  const Icon = icons[category] || Wrench;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
      <Icon className="h-3.5 w-3.5 text-blue-600" />
      {category}
    </span>
  );
}

export function AvailabilityBadge({ availability }) {
  const map = {
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200 dot-emerald-500',
    Busy: 'bg-amber-50 text-amber-700 border-amber-200 dot-amber-500',
    'Off Duty': 'bg-slate-100 text-slate-600 border-slate-200 dot-slate-400',
  };
  const cls = map[availability] || map.Available;
  const dotColor =
    availability === 'Available'
      ? 'bg-emerald-500'
      : availability === 'Busy'
      ? 'bg-amber-500'
      : 'bg-slate-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      {availability}
    </span>
  );
}

export function UserAvatar({ user, size = 'md' }) {
  const sizeMap = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-9 w-9 text-xs',
    lg: 'h-11 w-11 text-sm',
  };

  if (!user) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-600 ${sizeMap[size]}`}
      >
        ?
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white shadow-xs ${
        user.avatarColor || 'bg-blue-600'
      } ${sizeMap[size]}`}
      title={`${user.name} (${user.role})`}
    >
      {user.initials}
    </span>
  );
}
