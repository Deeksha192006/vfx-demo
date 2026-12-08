import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  MapPin,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_TO_SPECIALTY,
  OFFICE_LOCATIONS,
  PRIORITIES,
  PRIORITY_SLA_HOURS,
  ROLES,
} from '../data/seedData';
import { useApp } from '../context/AppContext';
import { PhotoUploadControl } from '../components/PhotoUploadControl';
import { AvailabilityBadge, PriorityBadge, StatusBadge, UserAvatar } from '../components/Badges';

export function ReportIssuePage({ onSelectTask, onNavigate }) {
  const {
    state,
    currentUser,
    staffUsers,
    getActiveTaskCountForUser,
    reportIssue,
    switchUser,
  } = useApp();

  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState(OFFICE_LOCATIONS[0]);
  const [customLocation, setCustomLocation] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('High');
  const [beforePhoto, setBeforePhoto] = useState(null);
  const [lastSubmission, setLastSubmission] = useState(null);

  const requiredSpecialty = CATEGORY_TO_SPECIALTY[category];

  // Live preview of the Auto-Assignment logic
  const autoAssignPreview = useMemo(() => {
    const matching = staffUsers.filter(
      (u) => u.role === ROLES.STAFF && u.specialty === requiredSpecialty
    );
    const available = matching.filter((u) => u.availability === 'Available');
    const chosen =
      available.length > 0
        ? [...available].sort(
            (a, b) =>
              getActiveTaskCountForUser(a.id, state.tasks) -
              getActiveTaskCountForUser(b.id, state.tasks)
          )[0]
        : null;
    return { matching, available, chosen };
  }, [staffUsers, requiredSpecialty, state.tasks, getActiveTaskCountForUser]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const resolvedLocation =
      location === '__custom__' ? customLocation.trim() || 'Studio Floor' : location;
    if (!description.trim()) return;

    const result = reportIssue({
      category,
      location: resolvedLocation,
      description: description.trim(),
      priority,
      beforePhoto,
    });

    setLastSubmission(result);
    setDescription('');
    setBeforePhoto(null);
    setCustomLocation('');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Report Studio Issue</h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            Submit a facility or workstation request as <span className="font-semibold text-blue-700">{currentUser.name}</span>.
            The system generates a unique Task ID and automatically routes to the best available technician.
          </p>
        </div>
      </div>

      {/* Submission Confirmation Banner */}
      {lastSubmission && (
        <div
          className={`rounded-2xl border p-5 shadow-xs ${
            lastSubmission.matchedStaff
              ? 'border-emerald-200 bg-emerald-50/80'
              : 'border-amber-200 bg-amber-50/80'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {lastSubmission.matchedStaff ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-amber-600" />
                )}
                <span className="font-mono text-sm font-bold text-slate-900">
                  {lastSubmission.task.id}
                </span>
                <StatusBadge status={lastSubmission.task.status} />
                <PriorityBadge priority={lastSubmission.task.priority} />
              </div>
              <p className="text-sm font-semibold text-slate-800">
                {lastSubmission.matchedStaff
                  ? `Automatically assigned to ${lastSubmission.matchedStaff.name} (${lastSubmission.matchedStaff.specialty})`
                  : `No available ${CATEGORY_TO_SPECIALTY[lastSubmission.task.category]} — Kept Unassigned & Supervisor notified`}
              </p>
              <p className="text-xs text-slate-600">
                Location: {lastSubmission.task.location} • Notifications dispatched & Dashboard updated.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectTask(lastSubmission.task.id)}
                className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Open Task Details
              </button>
              {lastSubmission.matchedStaff && (
                <button
                  type="button"
                  onClick={() => {
                    switchUser(lastSubmission.matchedStaff.id);
                    onNavigate('mytasks');
                  }}
                  className="rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                >
                  View as {lastSubmission.matchedStaff.name} →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-2"
        >
          {/* Category Selection */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Issue Category *
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-600/15'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <p
                      className={`text-xs font-bold ${
                        active ? 'text-blue-800' : 'text-slate-800'
                      }`}
                    >
                      {cat}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      → {CATEGORY_TO_SPECIALTY[cat]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Office Location */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-blue-600" />
                Office Location *
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                {OFFICE_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
                <option value="__custom__">+ Other / Custom Area</option>
              </select>
            </div>

            {location === '__custom__' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Custom Location Name *
                </label>
                <input
                  type="text"
                  required
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder="e.g., DI Theater Mezzanine"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}

            {/* Priority */}
            <div className={location === '__custom__' ? 'sm:col-span-2' : ''}>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Priority Level *
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PRIORITIES.map((p) => {
                  const active = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`rounded-xl border py-2 text-center text-xs font-bold transition ${
                        active
                          ? p === 'Urgent'
                            ? 'border-red-600 bg-red-50 text-red-700'
                            : p === 'High'
                            ? 'border-orange-500 bg-orange-50 text-orange-700'
                            : 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                      <span className="block text-[10px] font-normal text-slate-400">
                        {PRIORITY_SLA_HOURS[p]}h SLA
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Issue Description */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Issue Description *
              </label>
              <button
                type="button"
                onClick={() =>
                  setDescription(
                    `[${category}] Reported issue at ${
                      location === '__custom__' ? 'Studio Bay' : location
                    }: Requires immediate inspection to prevent artist workstation downtime.`
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <Sparkles className="h-3 w-3" />
                Auto-fill Sample Text
              </button>
            </div>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue clearly (equipment ID, leak/spill details, temperature reading, etc.)..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Issue Photo */}
          <PhotoUploadControl
            label="Issue Photo (Before)"
            value={beforePhoto}
            onChange={setBeforePhoto}
            category={category}
            sampleMode="before"
            helperText="Attach an initial photo or capture from mobile camera so technicians can verify before/after proof."
          />

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-500">
              Next Task ID: <strong className="font-mono text-slate-800">TSK-{state.nextTaskNumber}</strong>
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Send className="h-4 w-4" />
              Submit &amp; Auto-Assign
            </button>
          </div>
        </form>

        {/* Live Auto-Assignment Preview Sidebar */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <Cpu className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Auto-Assignment Engine</h2>
                <p className="text-[11px] text-slate-500">Live routing preview</p>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl bg-slate-50 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Selected Category:</span>
                <span className="font-semibold text-slate-900">{category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Matched Trade:</span>
                <span className="font-semibold text-blue-700">{requiredSpecialty}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Rule:</span>
                <span className="font-medium text-slate-700">Available + Fewest Active</span>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Eligible Specialists ({autoAssignPreview.matching.length})
              </p>
              {autoAssignPreview.matching.map((staff) => {
                const activeCount = getActiveTaskCountForUser(staff.id, state.tasks);
                const isWinner = autoAssignPreview.chosen?.id === staff.id;
                return (
                  <div
                    key={staff.id}
                    className={`flex items-center justify-between rounded-xl border p-2.5 ${
                      isWinner
                        ? 'border-emerald-300 bg-emerald-50/70'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar user={staff} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">{staff.name}</p>
                        <p className="text-[11px] text-slate-500">{activeCount} active tasks</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <AvailabilityBadge availability={staff.availability} />
                      {isWinner && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                          <UserCheck className="h-3 w-3" />
                          Will Auto-Assign
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {!autoAssignPreview.chosen && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  No <strong>{requiredSpecialty}</strong> is currently Available. Submitting now
                  will leave the task <strong>Unassigned</strong> and notify the Supervisor.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
