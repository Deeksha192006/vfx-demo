export function isTaskOverdue(task, referenceNow = Date.now()) {
  if (!task || task.status === 'Completed' || !task.dueAt) return false;
  return new Date(task.dueAt).getTime() < referenceNow;
}

export function isTaskNew(task, referenceNow = Date.now()) {
  if (!task) return false;
  if (task.status === 'New' || task.status === 'Unassigned') return true;
  const ageMs = referenceNow - new Date(task.reportedAt).getTime();
  return task.status !== 'Completed' && ageMs <= 24 * 3600 * 1000;
}

export function formatOverdueDuration(dueAt, referenceNow = Date.now()) {
  const diffMs = referenceNow - new Date(dueAt).getTime();
  if (diffMs <= 0) return '';
  const totalMins = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export function timeAgo(isoString) {
  if (!isoString) return '—';
  const diffMs = Date.now() - new Date(isoString).getTime();
  if (diffMs < 0) {
    const futureMins = Math.floor(Math.abs(diffMs) / 60000);
    if (futureMins < 60) return `in ${futureMins}m`;
    const futureHours = Math.floor(futureMins / 60);
    if (futureHours < 24) return `in ${futureHours}h`;
    return `in ${Math.floor(futureHours / 24)}d`;
  }
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getResolutionHours(task) {
  if (!task || !task.completedAt || !task.reportedAt) return null;
  const ms = new Date(task.completedAt).getTime() - new Date(task.reportedAt).getTime();
  return Math.max(0.1, Number((ms / 3600000).toFixed(1)));
}
