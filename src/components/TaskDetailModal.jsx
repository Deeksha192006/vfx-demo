import { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  History,
  MapPin,
  MessageSquarePlus,
  Play,
  RotateCcw,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { ROLES, CATEGORY_TO_SPECIALTY } from '../data/seedData';
import { useApp } from '../context/AppContext';
import {
  formatDateTime,
  formatOverdueDuration,
  isTaskOverdue,
  timeAgo,
} from '../utils/formatters';
import { CategoryBadge, PriorityBadge, StatusBadge, UserAvatar } from './Badges';
import { BeforeAfterCompare } from './BeforeAfterCompare';
import { PhotoUploadControl } from './PhotoUploadControl';

export function TaskDetailModal({ taskId, onClose }) {
  const {
    state,
    currentUser,
    staffUsers,
    getUserById,
    acceptTask,
    startWorkTask,
    addWorkNote,
    addProgressPhoto,
    completeTaskWithProof,
    assignTaskManually,
    reopenTask,
  } = useApp();

  const task = state.tasks.find((t) => t.id === taskId);
  const [noteText, setNoteText] = useState('');
  const [progressPhotoUrl, setProgressPhotoUrl] = useState(null);
  const [progressCaption, setProgressCaption] = useState('');
  const [afterPhoto, setAfterPhoto] = useState(null);
  const [completionRemarks, setCompletionRemarks] = useState('');
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [reopenMode, setReopenMode] = useState(false);
  const [reopenReason, setReopenReason] = useState('');

  if (!task) return null;

  const reporter = getUserById(task.reportedBy);
  const assignee = getUserById(task.assignedTo);
  const overdue = isTaskOverdue(task);
  const isSupervisorOrAdmin =
    currentUser.role === ROLES.SUPERVISOR || currentUser.role === ROLES.ADMIN;
  const isStaffUser = currentUser.role === ROLES.STAFF;
  const canExecuteTask =
    task.status !== 'Completed' &&
    (isSupervisorOrAdmin || (isStaffUser && task.assignedTo === currentUser.id));

  const requiredSpecialty = CATEGORY_TO_SPECIALTY[task.category];

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addWorkNote(task.id, noteText);
    setNoteText('');
  };

  const handleAttachProgress = () => {
    if (!progressPhotoUrl) return;
    addProgressPhoto(task.id, progressPhotoUrl, progressCaption || 'Work in progress photo');
    setProgressPhotoUrl(null);
    setProgressCaption('');
  };

  const handleComplete = () => {
    const ok = completeTaskWithProof(task.id, afterPhoto, completionRemarks);
    if (ok) {
      setAfterPhoto(null);
      setCompletionRemarks('');
    }
  };

  const handleManualAssign = () => {
    if (!selectedStaffId) return;
    assignTaskManually(task.id, selectedStaffId);
    setSelectedStaffId('');
  };

  const handleReopenSubmit = (e) => {
    e.preventDefault();
    if (!reopenReason.trim()) return;
    reopenTask(task.id, reopenReason);
    setReopenReason('');
    setReopenMode(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-2 backdrop-blur-[2px] sm:p-4">
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-4 py-3.5 sm:px-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-blue-700 px-2.5 py-0.5 font-mono text-xs font-semibold text-white">
                {task.id}
              </span>
              <StatusBadge status={task.status} overdue={overdue} />
              <PriorityBadge priority={task.priority} />
              <CategoryBadge category={task.category} />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                <MapPin className="h-3.5 w-3.5 text-blue-600" />
                {task.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                Reported {formatDateTime(task.reportedAt)} ({timeAgo(task.reportedAt)})
              </span>
              {overdue && (
                <span className="inline-flex items-center gap-1 font-semibold text-red-600">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Overdue by {formatOverdueDuration(task.dueAt)}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
            aria-label="Close task details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {/* Issue Description, Location & People */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
              <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
                    Work Location / Studio Area
                  </p>
                  <p className="truncate text-sm font-bold text-slate-900">{task.location}</p>
                </div>
              </div>

              <div>
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Issue Description
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">
                  {task.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>Source: {task.source || 'Employee Report'}</span>
                <span>•</span>
                <span>SLA Target: {formatDateTime(task.dueAt)}</span>
                {task.completedAt && (
                  <>
                    <span>•</span>
                    <span className="font-semibold text-emerald-700">
                      Completed: {formatDateTime(task.completedAt)}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="border-b border-slate-200 pb-3">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Location
                </p>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-blue-600" />
                  <p className="text-sm font-bold text-slate-900">{task.location}</p>
                </div>
              </div>

              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Reported By
                </p>
                <div className="flex items-center gap-2.5">
                  <UserAvatar user={reporter} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {reporter?.name || 'Unknown'}
                    </p>
                    <p className="truncate text-xs text-slate-500">{reporter?.title}</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Assigned Staff ({requiredSpecialty})
                </p>
                {assignee ? (
                  <div className="flex items-center gap-2.5">
                    <UserAvatar user={assignee} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {assignee.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {assignee.specialty} • {assignee.availability}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                    Unassigned — Awaiting Supervisor assignment
                  </div>
                )}

                {isSupervisorOrAdmin && task.status !== 'Completed' && (
                  <div className="mt-3 flex gap-1.5">
                    <select
                      value={selectedStaffId}
                      onChange={(e) => setSelectedStaffId(e.target.value)}
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="">
                        {assignee ? 'Reassign technician...' : 'Assign technician...'}
                      </option>
                      {staffUsers.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name} ({st.specialty} • {st.availability})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!selectedStaffId}
                      onClick={handleManualAssign}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Assign
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Workflow Action Bar for Assigned Staff / Supervisor */}
          {canExecuteTask && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">
                  Task Action Workflow
                </p>
                <p className="text-xs text-blue-700">
                  {task.status === 'Unassigned'
                    ? 'Assign a technician first, or start work directly as Supervisor.'
                    : task.status === 'Assigned' || task.status === 'Reopened'
                    ? 'Accept the task to acknowledge receipt, then start work.'
                    : task.status === 'Accepted'
                    ? 'Click Start Work to mark this job In Progress.'
                    : 'Task is In Progress — add notes/photos or upload After Photo proof to complete.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(task.status === 'Assigned' || task.status === 'Reopened') && (
                  <button
                    type="button"
                    onClick={() => acceptTask(task.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Accept Task
                  </button>
                )}
                {['Assigned', 'Accepted', 'Reopened'].includes(task.status) && (
                  <button
                    type="button"
                    onClick={() => startWorkTask(task.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start Work (In Progress)
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Completed Proof & Supervisor Reopen */}
          {task.status === 'Completed' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      <h4 className="text-sm font-bold">Verified Completion &amp; Remarks</h4>
                    </div>
                    <p className="mt-1 text-sm text-emerald-900">
                      {task.completionRemarks || 'Task completed with photo verification.'}
                    </p>
                    <p className="mt-1 text-xs text-emerald-700">
                      Completed on {formatDateTime(task.completedAt)} by{' '}
                      {assignee?.name || 'Facility Team'}
                    </p>
                  </div>

                  {isSupervisorOrAdmin && !reopenMode && (
                    <button
                      type="button"
                      onClick={() => setReopenMode(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-xs transition hover:bg-rose-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reopen Task
                    </button>
                  )}
                </div>

                {reopenMode && (
                  <form
                    onSubmit={handleReopenSubmit}
                    className="mt-3 space-y-2 rounded-lg border border-rose-200 bg-white p-3"
                  >
                    <label className="block text-xs font-semibold text-rose-800">
                      Reason for Reopening (sent to Technician &amp; Reporter)
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={reopenReason}
                      onChange={(e) => setReopenReason(e.target.value)}
                      placeholder="Describe what was unsatisfactory or needs rework..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-rose-500 focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReopenMode(false)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Confirm Reopen
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <BeforeAfterCompare beforePhoto={task.beforePhoto} afterPhoto={task.afterPhoto} />
            </div>
          )}

          {/* Mandatory Task Completion With Photo Proof Section (when not yet Completed) */}
          {task.status !== 'Completed' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Original Issue Photo */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Original Issue Photo (Before)
                </h4>
                {task.beforePhoto ? (
                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <img
                      src={task.beforePhoto}
                      alt="Reported issue"
                      className="h-52 w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-400">
                    No initial issue photo was uploaded
                  </div>
                )}
              </div>

              {/* Complete Task With Mandatory After Photo */}
              <div className="rounded-xl border border-blue-200 bg-white p-4 shadow-xs">
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-blue-700">
                    <ClipboardCheck className="h-4 w-4" />
                    Task Completion With Photo Proof
                  </h4>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 border border-amber-200">
                    After-Photo Mandatory
                  </span>
                </div>

                {canExecuteTask ? (
                  <div className="space-y-3">
                    <PhotoUploadControl
                      label="Upload After Photo"
                      value={afterPhoto}
                      onChange={setAfterPhoto}
                      category={task.category}
                      sampleMode="after"
                      required
                      helperText="Camera capture or image upload required to enable Complete Task."
                    />

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Completion Remarks
                      </label>
                      <textarea
                        rows={2}
                        value={completionRemarks}
                        onChange={(e) => setCompletionRemarks(e.target.value)}
                        placeholder="Summarize repairs, parts replaced, or verification readings..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={!afterPhoto}
                      onClick={handleComplete}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {afterPhoto
                        ? 'Complete Task & Notify Reporter'
                        : 'Upload After Photo to Enable Complete Task'}
                    </button>
                  </div>
                ) : (
                  <div className="flex h-48 flex-col items-center justify-center rounded-lg bg-slate-50 p-4 text-center text-xs text-slate-500">
                    <p className="font-medium text-slate-700">
                      Only the assigned technician ({assignee?.name || 'Unassigned'}) or a
                      Supervisor/Admin can submit completion proof.
                    </p>
                    <p className="mt-1">
                      Tip: Switch role in the top bar to{' '}
                      <span className="font-semibold text-blue-700">
                        {assignee?.name || 'Facility Staff'}
                      </span>{' '}
                      to test completion with photo proof.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Work Notes & Progress Photos */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Work Notes */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h4 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <MessageSquarePlus className="h-4 w-4 text-blue-600" />
                Work Notes ({task.workNotes.length})
              </h4>
              <div className="max-h-44 space-y-2.5 overflow-y-auto pr-1">
                {task.workNotes.length === 0 ? (
                  <p className="text-xs text-slate-400">No technician notes recorded yet.</p>
                ) : (
                  task.workNotes.map((note) => {
                    const author = getUserById(note.authorId);
                    return (
                      <div
                        key={note.id}
                        className="rounded-lg border border-slate-100 bg-slate-50 p-2.5"
                      >
                        <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-700">
                            {author?.name || 'Staff'}
                          </span>
                          <span>{formatDateTime(note.createdAt)}</span>
                        </div>
                        <p className="text-xs text-slate-700">{note.text}</p>
                      </div>
                    );
                  })
                )}
              </div>

              {canExecuteTask && (
                <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add technician work note..."
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-900"
                  >
                    Add Note
                  </button>
                </form>
              )}
            </div>

            {/* Progress Photos & Reopen Audit */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h4 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <History className="h-4 w-4 text-blue-600" />
                Progress Photos &amp; Reopen Log
              </h4>

              {task.reopenHistory.length > 0 && (
                <div className="mb-3 space-y-2">
                  {task.reopenHistory.map((ro) => {
                    const who = getUserById(ro.reopenedBy);
                    return (
                      <div
                        key={ro.id}
                        className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs"
                      >
                        <p className="font-semibold text-rose-800">
                          Reopened by {who?.name || 'Supervisor'} • {formatDateTime(ro.reopenedAt)}
                        </p>
                        <p className="mt-0.5 text-rose-700">{ro.reason}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {task.progressPhotos.length > 0 ? (
                <div className="mb-3 grid grid-cols-2 gap-2">
                  {task.progressPhotos.map((pp) => (
                    <div
                      key={pp.id}
                      className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                    >
                      <img src={pp.url} alt={pp.caption} className="h-24 w-full object-cover" />
                      <p className="truncate px-2 py-1 text-[11px] text-slate-600">{pp.caption}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mb-3 text-xs text-slate-400">No intermediate progress photos.</p>
              )}

              {canExecuteTask && (
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <PhotoUploadControl
                    label="Attach Progress Photo"
                    value={progressPhotoUrl}
                    onChange={setProgressPhotoUrl}
                    category={task.category}
                    sampleMode="before"
                  />
                  {progressPhotoUrl && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={progressCaption}
                        onChange={(e) => setProgressCaption(e.target.value)}
                        placeholder="Caption (e.g., Replaced coil valve)..."
                        className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAttachProgress}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Save Photo
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
