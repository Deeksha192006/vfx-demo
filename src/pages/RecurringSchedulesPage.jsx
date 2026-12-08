import { useState } from 'react';
import {
  CalendarClock,
  CalendarSync,
  Camera,
  CheckCircle2,
  CheckSquare,
  MapPin,
  PlayCircle,
  Plus,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, OFFICE_LOCATIONS, PRIORITIES } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { formatDateTime } from '../utils/formatters';
import { CategoryBadge, PriorityBadge, StatusBadge, UserAvatar } from '../components/Badges';
import { PhotoUploadControl } from '../components/PhotoUploadControl';

export function RecurringSchedulesPage() {
  const {
    state,
    staffUsers,
    getUserById,
    createSchedule,
    toggleScheduleChecklistItem,
    completeScheduleWithProof,
    simulateScheduledTaskGeneration,
  } = useApp();

  const [filter, setFilter] = useState('ALL'); // ALL | Upcoming | Overdue | Completed
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [completingSchedule, setCompletingSchedule] = useState(null);
  const [afterPhoto, setAfterPhoto] = useState(null);
  const [remarks, setRemarks] = useState('');

  // Create form state
  const [title, setTitle] = useState('');
  const [frequency, setFrequency] = useState('Daily');
  const [category, setCategory] = useState('Cleaning');
  const [area, setArea] = useState(OFFICE_LOCATIONS[0]);
  const [priority, setPriority] = useState('Medium');
  const [assignedTo, setAssignedTo] = useState(staffUsers[0]?.id || '');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date(Date.now() + 4 * 3600 * 1000);
    return d.toISOString().slice(0, 16);
  });
  const [checklistInput, setChecklistInput] = useState('');
  const [checklist, setChecklist] = useState([
    'Inspect area cleanliness & safety clearance',
    'Verify equipment indicator status',
  ]);

  const filteredSchedules = state.schedules.filter((s) =>
    filter === 'ALL' ? true : s.status === filter
  );

  const handleAddChecklistItem = () => {
    if (!checklistInput.trim()) return;
    setChecklist((prev) => [...prev, checklistInput.trim()]);
    setChecklistInput('');
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || checklist.length === 0) return;
    createSchedule({
      title: title.trim(),
      frequency,
      category,
      area,
      priority,
      assignedTo,
      dueDate: new Date(dueDate).toISOString(),
      checklist,
    });
    setShowCreateModal(false);
    setTitle('');
    setChecklist([
      'Inspect area cleanliness & safety clearance',
      'Verify equipment indicator status',
    ]);
  };

  const handleCompleteSchedule = () => {
    if (!completingSchedule) return;
    const ok = completeScheduleWithProof(completingSchedule.id, afterPhoto, remarks);
    if (ok) {
      setCompletingSchedule(null);
      setAfterPhoto(null);
      setRemarks('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Recurring Cleaning &amp; Preventive Maintenance
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            Automate daily, weekly, and monthly studio checklists, simulate scheduled dispatch, and
            verify completion with photo proof.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => simulateScheduledTaskGeneration()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
          >
            <PlayCircle className="h-4 w-4" />
            Simulate Scheduled Task Generation
          </button>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            New Schedule
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'Overdue', 'Upcoming', 'Completed'].map((tab) => {
          const count =
            tab === 'ALL'
              ? state.schedules.length
              : state.schedules.filter((s) => s.status === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === tab
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab === 'ALL' ? 'All Schedules' : tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Schedules Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {filteredSchedules.map((sch) => {
          const assignee = getUserById(sch.assignedTo);
          const checkedCount = sch.checklist.filter((c) => c.checked).length;
          return (
            <div
              key={sch.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-2xs ${
                sch.status === 'Overdue' ? 'border-red-300' : 'border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                      {sch.id}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200">
                      <CalendarSync className="h-3 w-3" />
                      {sch.frequency}
                    </span>
                    <StatusBadge status={sch.status} />
                  </div>
                  <PriorityBadge priority={sch.priority} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{sch.title}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                      {sch.area}
                    </span>
                    <CategoryBadge category={sch.category} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <CalendarClock className="h-3.5 w-3.5 text-blue-600" />
                    Due: <strong>{formatDateTime(sch.dueDate)}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                    <UserAvatar user={assignee} size="xs" />
                    {assignee?.name || 'Unassigned'}
                  </span>
                </div>

                {/* Interactive Checklist */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Checklist ({checkedCount}/{sch.checklist.length})
                  </p>
                  <div className="space-y-1.5">
                    {sch.checklist.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleScheduleChecklistItem(sch.id, item.id)}
                        className="flex w-full items-center gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-left text-xs transition hover:bg-slate-100"
                      >
                        {item.checked ? (
                          <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <Square className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <span
                          className={
                            item.checked ? 'text-slate-400 line-through' : 'text-slate-700'
                          }
                        >
                          {item.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {sch.afterPhoto && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                    <p className="mb-1.5 text-xs font-bold text-emerald-800">
                      Completed Proof ({formatDateTime(sch.lastCompletedAt)})
                    </p>
                    <img
                      src={sch.afterPhoto}
                      alt="Schedule completion proof"
                      className="h-32 w-full rounded-lg object-cover"
                    />
                    {sch.completionRemarks && (
                      <p className="mt-1.5 text-xs text-emerald-900">{sch.completionRemarks}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => simulateScheduledTaskGeneration(sch.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <PlayCircle className="h-3.5 w-3.5 text-blue-600" />
                  Dispatch Live Task
                </button>
                {sch.status !== 'Completed' && (
                  <button
                    type="button"
                    onClick={() => setCompletingSchedule(sch)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Complete With Photo Proof
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Schedule Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateSubmit}
            className="max-h-[92vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Create Recurring Schedule</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Schedule Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Weekly Render Farm Filter Vacuuming"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Frequency
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Office Area
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                >
                  {OFFICE_LOCATIONS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Assign Staff
                </label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                >
                  {staffUsers.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.specialty})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Due Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Checklist Items
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={checklistInput}
                  onChange={(e) => setChecklistInput(e.target.value)}
                  placeholder="Add checklist step..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddChecklistItem}
                  className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Add
                </button>
              </div>
              <ul className="mt-2 space-y-1">
                {checklist.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => setChecklist((p) => p.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Save Schedule
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Complete Schedule With Photo Proof Modal */}
      {completingSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Complete {completingSchedule.id}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCompletingSchedule(null);
                  setAfterPhoto(null);
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">{completingSchedule.title}</p>

            <PhotoUploadControl
              label="Completion Proof Photo"
              value={afterPhoto}
              onChange={setAfterPhoto}
              category={completingSchedule.category}
              sampleMode="after"
              required
              helperText="Photo proof required before marking this recurring task Complete."
            />

            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Optional inspection notes..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
            />

            <button
              type="button"
              disabled={!afterPhoto}
              onClick={handleCompleteSchedule}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              <CheckCircle2 className="h-4 w-4" />
              {afterPhoto ? 'Complete Scheduled Task' : 'Upload Photo Proof First'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
