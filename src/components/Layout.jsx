import { useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  CalendarSync,
  CheckCircle2,
  ClipboardList,
  Eye,
  LayoutDashboard,
  Menu,
  MessageSquare,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  UserCog,
  X,
} from 'lucide-react';
import { ROLES } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { UserAvatar } from './Badges';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'report', label: 'Report Issue', icon: PlusCircle },
  { id: 'mytasks', label: 'My Tasks', icon: ClipboardList },
  { id: 'monitoring', label: 'Supervisor Monitor', icon: Eye },
  { id: 'schedules', label: 'Recurring Tasks', icon: CalendarSync },
  { id: 'communication', label: 'Team Chat', icon: MessageSquare },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'reports', label: 'Reports & SLA', icon: BarChart3 },
];

export function Layout({
  activeTab,
  setActiveTab,
  onOpenNotifications,
  children,
}) {
  const {
    currentUser,
    staffUsers,
    unreadChatCount,
    unreadNotificationCount,
    switchRole,
    switchUser,
    resetDemoData,
    toast,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const roleOptions = [
    { role: ROLES.ADMIN, short: 'Admin' },
    { role: ROLES.SUPERVISOR, short: 'Supervisor' },
    { role: ROLES.EMPLOYEE, short: 'Employee' },
    { role: ROLES.STAFF, short: 'Facility Staff' },
  ];

  const handleNavClick = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-blue-500 text-white shadow-sm">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold tracking-tight text-slate-900">
              NextPulse Facility
            </p>
            <p className="truncate text-[11px] font-medium text-blue-600">
              What&apos;s Next Infotech
            </p>
          </div>
        </div>

        {/* Active User Card */}
        <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <UserAvatar user={currentUser} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-slate-900">{currentUser.name}</p>
              <p className="truncate text-[11px] text-slate-500">
                {currentUser.specialty || currentUser.title}
              </p>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
              <ShieldCheck className="h-3 w-3" />
              {currentUser.role}
            </span>
            <span className="text-[10px] font-medium text-slate-400">VFX Studio Demo</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badge =
              item.id === 'communication'
                ? unreadChatCount
                : item.id === 'notifications'
                ? unreadNotificationCount
                : 0;
            const label =
              item.id === 'mytasks' && currentUser.role === ROLES.EMPLOYEE
                ? 'My Reported Issues'
                : item.label;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {label}
                </span>
                {badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-blue-600 text-white'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-slate-200 p-4 space-y-2.5">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          ) : (
            <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-center">
              <p className="mb-2 text-[11px] font-semibold text-red-800">
                Restore baseline studio data?
              </p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 rounded-lg bg-white py-1 text-xs font-medium text-slate-600 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setConfirmReset(false);
                  }}
                  className="flex-1 rounded-lg bg-red-600 py-1 text-xs font-semibold text-white"
                >
                  Reset
                </button>
              </div>
            </div>
          )}
          <p className="text-center text-[10px] text-slate-400">
            Interactive App Demo • LocalStorage Persisted
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">NextPulse Facility</p>
                  <p className="text-[11px] text-blue-600">What&apos;s Next Infotech</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-slate-200 p-3">
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setMobileMenuOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar with Role Switcher */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="lg:hidden">
                <p className="text-sm font-bold text-slate-900">NextPulse Facility</p>
                <p className="text-[10px] font-medium text-blue-600">What&apos;s Next Infotech</p>
              </div>

              {/* Demo Role Switcher */}
              <div className="hidden items-center gap-2 md:flex">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <UserCog className="h-3.5 w-3.5 text-blue-600" />
                  Demo Role:
                </span>
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5">
                  {roleOptions.map((opt) => {
                    const active = currentUser.role === opt.role;
                    return (
                      <button
                        key={opt.role}
                        type="button"
                        onClick={() => switchRole(opt.role)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                          active
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.short}
                      </button>
                    );
                  })}
                </div>

                {currentUser.role === ROLES.STAFF && (
                  <select
                    value={currentUser.id}
                    onChange={(e) => switchUser(e.target.value)}
                    aria-label="Select Facility Staff profile"
                    className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800 focus:outline-none"
                  >
                    {staffUsers.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name} — {st.specialty}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Mobile Role Selector */}
              <select
                value={currentUser.id}
                onChange={(e) => switchUser(e.target.value)}
                aria-label="Switch demo user"
                className="max-w-[170px] rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-700 md:hidden"
              >
                <optgroup label="Leadership & Artists">
                  <option value="u-admin">Vikram (Admin)</option>
                  <option value="u-sup">Priya (Supervisor)</option>
                  <option value="u-emp1">Aarav (Employee)</option>
                </optgroup>
                <optgroup label="Facility / Housekeeping Staff">
                  {staffUsers.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.specialty})
                    </option>
                  ))}
                </optgroup>
              </select>

              <button
                type="button"
                onClick={() => handleNavClick('report')}
                className="hidden items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 sm:inline-flex"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Report Issue
              </button>

              <button
                type="button"
                onClick={onOpenNotifications}
                className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
                aria-label="Open notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 pb-24 sm:p-6 lg:pb-8">{children}</main>

        {/* Mobile Bottom Quick Navigation */}
        <nav className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 py-1.5 backdrop-blur-sm lg:hidden">
          {[
            { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
            { id: 'report', label: 'Report', icon: PlusCircle },
            { id: 'mytasks', label: 'Tasks', icon: ClipboardList },
            { id: 'monitoring', label: 'Monitor', icon: Eye },
            { id: 'communication', label: 'Chat', icon: MessageSquare, badge: unreadChatCount },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
                  active ? 'text-blue-600' : 'text-slate-500'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
                {item.badge > 0 && (
                  <span className="absolute top-0 right-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Global Toast */}
      {toast && (
        <div className="fixed right-4 bottom-20 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-xl lg:bottom-6">
          <CheckCircle2
            className={`h-4 w-4 shrink-0 ${
              toast.type === 'error'
                ? 'text-red-400'
                : toast.type === 'warning'
                ? 'text-amber-400'
                : 'text-emerald-400'
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
