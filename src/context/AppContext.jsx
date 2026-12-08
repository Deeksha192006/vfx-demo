import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CATEGORY_TO_SPECIALTY,
  PRIORITY_SLA_HOURS,
  ROLES,
  createSeedData,
} from '../data/seedData';
import { isTaskOverdue } from '../utils/formatters';

const STORAGE_KEY = 'whatsnext_vfx_facility_demo_v1';

const AppContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.tasks)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data if storage is unreadable
  }
  return createSeedData();
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota issues gracefully
    }
  }, [state]);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 4500);
  };

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) || state.users[0],
    [state.users, state.currentUserId]
  );

  const staffUsers = useMemo(
    () => state.users.filter((u) => u.role === ROLES.STAFF),
    [state.users]
  );

  const getUserById = (userId) => state.users.find((u) => u.id === userId) || null;

  const getActiveTaskCountForUser = (userId, tasksList = state.tasks) =>
    tasksList.filter(
      (t) =>
        t.assignedTo === userId &&
        ['Assigned', 'Accepted', 'In Progress', 'Reopened'].includes(t.status)
    ).length;

  const findAutoAssignee = (category, usersList, tasksList) => {
    const requiredSpecialty = CATEGORY_TO_SPECIALTY[category] || 'Facility Staff';
    const eligible = usersList.filter(
      (u) =>
        u.role === ROLES.STAFF &&
        u.specialty === requiredSpecialty &&
        u.availability === 'Available'
    );
    if (eligible.length === 0) return null;

    // Pick available eligible staff with fewest active tasks
    const sorted = [...eligible].sort((a, b) => {
      const countA = getActiveTaskCountForUser(a.id, tasksList);
      const countB = getActiveTaskCountForUser(b.id, tasksList);
      return countA - countB;
    });
    return sorted[0];
  };

  const switchUser = (userId) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    setState((prev) => ({ ...prev, currentUserId: userId }));
    showToast(`Switched demo view to ${target.name} (${target.role})`, 'info');
  };

  const switchRole = (roleName) => {
    const matching = state.users.find((u) => u.role === roleName);
    if (matching) {
      switchUser(matching.id);
    }
  };

  const toggleStaffAvailability = (staffId, nextAvailability) => {
    setState((prev) => {
      const targetUser = prev.users.find((u) => u.id === staffId);
      const users = prev.users.map((u) =>
        u.id === staffId ? { ...u, availability: nextAvailability } : u
      );
      const log = {
        id: `act-${Date.now()}`,
        action: 'Staff Availability',
        detail: `${targetUser?.name || 'Staff'} status set to ${nextAvailability}`,
        actorId: prev.currentUserId,
        taskId: null,
        timestamp: new Date().toISOString(),
      };
      return {
        ...prev,
        users,
        activityLogs: [log, ...prev.activityLogs],
      };
    });
    showToast(`Updated staff availability to ${nextAvailability}`, 'success');
  };

  const reportIssue = ({ category, location, description, priority, beforePhoto }) => {
    const taskId = `TSK-${state.nextTaskNumber}`;
    const nowIso = new Date().toISOString();
    const slaHours = PRIORITY_SLA_HOURS[priority] || 12;
    const dueIso = new Date(Date.now() + slaHours * 3600 * 1000).toISOString();

    const matchedStaff = findAutoAssignee(category, state.users, state.tasks);
    const reporter = currentUser;

    const newTask = {
      id: taskId,
      category,
      location,
      description,
      priority,
      status: matchedStaff ? 'Assigned' : 'Unassigned',
      reportedBy: reporter.id,
      reportedAt: nowIso,
      dueAt: dueIso,
      assignedTo: matchedStaff ? matchedStaff.id : null,
      assignedAt: matchedStaff ? nowIso : null,
      acceptedAt: null,
      startedAt: null,
      completedAt: null,
      beforePhoto: beforePhoto || null,
      afterPhoto: null,
      progressPhotos: [],
      workNotes: [],
      completionRemarks: '',
      reopenHistory: [],
      source: 'Employee Report',
    };

    const newNotifications = [
      {
        id: `n-${Date.now()}-1`,
        type: 'new_task',
        title: `New Issue Reported: ${taskId}`,
        message: `${reporter.name} reported ${category} at ${location} (${priority}).`,
        taskId,
        chatId: null,
        targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR],
        targetUserIds: ['u-sup', 'u-admin'],
        readBy: [],
        createdAt: nowIso,
      },
    ];

    const newLogs = [
      {
        id: `act-${Date.now()}-1`,
        action: 'Issue Reported',
        detail: `${reporter.name} reported ${taskId} (${category}) at ${location}`,
        actorId: reporter.id,
        taskId,
        timestamp: nowIso,
      },
    ];

    if (matchedStaff) {
      newNotifications.unshift({
        id: `n-${Date.now()}-2`,
        type: 'auto_assigned',
        title: `Auto-Assigned: ${taskId} → ${matchedStaff.name}`,
        message: `Matched ${matchedStaff.specialty} (${getActiveTaskCountForUser(
          matchedStaff.id,
          state.tasks
        )} active tasks).`,
        taskId,
        chatId: null,
        targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.STAFF, ROLES.EMPLOYEE],
        targetUserIds: [matchedStaff.id, reporter.id, 'u-sup'],
        readBy: [],
        createdAt: nowIso,
      });
      newLogs.unshift({
        id: `act-${Date.now()}-2`,
        action: 'Auto-Assigned',
        detail: `${taskId} automatically assigned to ${matchedStaff.name} (${matchedStaff.specialty})`,
        actorId: 'system',
        taskId,
        timestamp: nowIso,
      });
    } else {
      const requiredSpecialty = CATEGORY_TO_SPECIALTY[category] || 'Facility Staff';
      newNotifications.unshift({
        id: `n-${Date.now()}-2`,
        type: 'new_task',
        title: `Manual Assignment Required: ${taskId}`,
        message: `No available ${requiredSpecialty} for ${location}. Task kept Unassigned.`,
        taskId,
        chatId: null,
        targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR],
        targetUserIds: ['u-sup', 'u-admin'],
        readBy: [],
        createdAt: nowIso,
      });
      newLogs.unshift({
        id: `act-${Date.now()}-2`,
        action: 'Auto-Assign Fallback',
        detail: `${taskId} kept Unassigned — no available ${requiredSpecialty}`,
        actorId: 'system',
        taskId,
        timestamp: nowIso,
      });
    }

    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
      notifications: [...newNotifications, ...prev.notifications],
      activityLogs: [...newLogs, ...prev.activityLogs],
      nextTaskNumber: prev.nextTaskNumber + 1,
    }));

    showToast(
      matchedStaff
        ? `${taskId} created & auto-assigned to ${matchedStaff.name}!`
        : `${taskId} created (Unassigned — Supervisor notified).`,
      matchedStaff ? 'success' : 'warning'
    );

    return { task: newTask, matchedStaff };
  };

  const assignTaskManually = (taskId, staffId) => {
    const nowIso = new Date().toISOString();
    const staff = getUserById(staffId);
    if (!staff) return;

    setState((prev) => {
      const existing = prev.tasks.find((t) => t.id === taskId);
      if (!existing) return prev;
      const isReassign = Boolean(existing.assignedTo && existing.assignedTo !== staffId);

      const tasks = prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assignedTo: staffId,
              assignedAt: nowIso,
              status: t.status === 'Unassigned' || t.status === 'New' ? 'Assigned' : t.status,
            }
          : t
      );

      const notif = {
        id: `n-${Date.now()}`,
        type: 'auto_assigned',
        title: `${isReassign ? 'Reassigned' : 'Assigned'}: ${taskId} → ${staff.name}`,
        message: `${currentUser.name} assigned ${existing.category} (${existing.location}) to ${staff.name}.`,
        taskId,
        chatId: null,
        targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.STAFF, ROLES.EMPLOYEE],
        targetUserIds: [staffId, existing.reportedBy, 'u-sup'],
        readBy: [],
        createdAt: nowIso,
      };

      const log = {
        id: `act-${Date.now()}`,
        action: isReassign ? 'Task Reassigned' : 'Task Assigned',
        detail: `${currentUser.name} ${isReassign ? 'reassigned' : 'assigned'} ${taskId} to ${staff.name}`,
        actorId: currentUser.id,
        taskId,
        timestamp: nowIso,
      };

      return {
        ...prev,
        tasks,
        notifications: [notif, ...prev.notifications],
        activityLogs: [log, ...prev.activityLogs],
      };
    });

    showToast(`${taskId} assigned to ${staff.name}`, 'success');
  };

  const acceptTask = (taskId) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      if (!task) return prev;
      const tasks = prev.tasks.map((t) =>
        t.id === taskId ? { ...t, status: 'Accepted', acceptedAt: nowIso } : t
      );
      const notif = {
        id: `n-${Date.now()}`,
        type: 'task_accepted',
        title: `Task Accepted: ${taskId}`,
        message: `${currentUser.name} accepted ${task.category} at ${task.location}.`,
        taskId,
        chatId: null,
        targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.EMPLOYEE],
        targetUserIds: [task.reportedBy, 'u-sup', 'u-admin'],
        readBy: [],
        createdAt: nowIso,
      };
      const log = {
        id: `act-${Date.now()}`,
        action: 'Task Accepted',
        detail: `${currentUser.name} accepted ${taskId}`,
        actorId: currentUser.id,
        taskId,
        timestamp: nowIso,
      };
      return {
        ...prev,
        tasks,
        notifications: [notif, ...prev.notifications],
        activityLogs: [log, ...prev.activityLogs],
      };
    });
    showToast(`${taskId} accepted`, 'success');
  };

  const startWorkTask = (taskId) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      if (!task) return prev;
      const tasks = prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'In Progress',
              acceptedAt: t.acceptedAt || nowIso,
              startedAt: t.startedAt || nowIso,
            }
          : t
      );
      const notif = {
        id: `n-${Date.now()}`,
        type: 'task_started',
        title: `Work Started: ${taskId}`,
        message: `${currentUser.name} started work on ${task.location}.`,
        taskId,
        chatId: null,
        targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.EMPLOYEE],
        targetUserIds: [task.reportedBy, 'u-sup', 'u-admin'],
        readBy: [],
        createdAt: nowIso,
      };
      const log = {
        id: `act-${Date.now()}`,
        action: 'Work Started',
        detail: `${currentUser.name} changed ${taskId} to In Progress`,
        actorId: currentUser.id,
        taskId,
        timestamp: nowIso,
      };
      return {
        ...prev,
        tasks,
        notifications: [notif, ...prev.notifications],
        activityLogs: [log, ...prev.activityLogs],
      };
    });
    showToast(`${taskId} marked In Progress`, 'info');
  };

  const addWorkNote = (taskId, text) => {
    if (!text.trim()) return;
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const tasks = prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              workNotes: [
                ...t.workNotes,
                {
                  id: `wn-${Date.now()}`,
                  text: text.trim(),
                  createdAt: nowIso,
                  authorId: currentUser.id,
                },
              ],
            }
          : t
      );
      const log = {
        id: `act-${Date.now()}`,
        action: 'Work Note Added',
        detail: `${currentUser.name} added a work note on ${taskId}`,
        actorId: currentUser.id,
        taskId,
        timestamp: nowIso,
      };
      return {
        ...prev,
        tasks,
        activityLogs: [log, ...prev.activityLogs],
      };
    });
    showToast('Work note saved', 'success');
  };

  const addProgressPhoto = (taskId, url, caption = 'In-progress update') => {
    if (!url) return;
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const tasks = prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              progressPhotos: [
                ...t.progressPhotos,
                {
                  id: `pp-${Date.now()}`,
                  url,
                  caption,
                  uploadedAt: nowIso,
                  uploadedBy: currentUser.id,
                },
              ],
            }
          : t
      );
      const log = {
        id: `act-${Date.now()}`,
        action: 'Progress Photo',
        detail: `${currentUser.name} uploaded a progress photo for ${taskId}`,
        actorId: currentUser.id,
        taskId,
        timestamp: nowIso,
      };
      return {
        ...prev,
        tasks,
        activityLogs: [log, ...prev.activityLogs],
      };
    });
    showToast('Progress photo attached', 'success');
  };

  const completeTaskWithProof = (taskId, afterPhoto, completionRemarks) => {
    if (!afterPhoto) {
      showToast('After-photo proof is required before completing a task.', 'error');
      return false;
    }
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      if (!task) return prev;
      const tasks = prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'Completed',
              completedAt: nowIso,
              afterPhoto,
              completionRemarks:
                completionRemarks?.trim() || 'Work completed and verified with photo proof.',
            }
          : t
      );

      const notif = {
        id: `n-${Date.now()}`,
        type: 'task_completed',
        title: `Task Completed: ${taskId}`,
        message: `${currentUser.name} completed ${task.category} at ${task.location} with photo proof.`,
        taskId,
        chatId: null,
        targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.EMPLOYEE],
        targetUserIds: [task.reportedBy, 'u-sup', 'u-admin'],
        readBy: [],
        createdAt: nowIso,
      };

      const log = {
        id: `act-${Date.now()}`,
        action: 'Task Completed',
        detail: `${currentUser.name} completed ${taskId} with Before/After photo proof`,
        actorId: currentUser.id,
        taskId,
        timestamp: nowIso,
      };

      return {
        ...prev,
        tasks,
        notifications: [notif, ...prev.notifications],
        activityLogs: [log, ...prev.activityLogs],
      };
    });
    showToast(`${taskId} completed! Reporter & Supervisor notified.`, 'success');
    return true;
  };

  const reopenTask = (taskId, reason) => {
    if (!reason.trim()) return;
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      if (!task) return prev;
      const tasks = prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'Reopened',
              completedAt: null,
              reopenHistory: [
                ...t.reopenHistory,
                {
                  id: `ro-${Date.now()}`,
                  reason: reason.trim(),
                  reopenedBy: currentUser.id,
                  reopenedAt: nowIso,
                },
              ],
            }
          : t
      );

      const notif = {
        id: `n-${Date.now()}`,
        type: 'task_reopened',
        title: `Task Reopened: ${taskId}`,
        message: `${currentUser.name} reopened ${taskId}: "${reason.trim()}"`,
        taskId,
        chatId: null,
        targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.STAFF, ROLES.EMPLOYEE],
        targetUserIds: [task.assignedTo, task.reportedBy, 'u-sup'].filter(Boolean),
        readBy: [],
        createdAt: nowIso,
      };

      const log = {
        id: `act-${Date.now()}`,
        action: 'Task Reopened',
        detail: `${currentUser.name} reopened ${taskId} (${reason.trim()})`,
        actorId: currentUser.id,
        taskId,
        timestamp: nowIso,
      };

      return {
        ...prev,
        tasks,
        notifications: [notif, ...prev.notifications],
        activityLogs: [log, ...prev.activityLogs],
      };
    });
    showToast(`${taskId} reopened and technician notified`, 'warning');
  };

  // Recurring Schedules
  const createSchedule = ({ title, frequency, category, area, priority, assignedTo, dueDate, checklist }) => {
    const id = `SCH-${state.nextScheduleNumber}`;
    const nowIso = new Date().toISOString();
    const isOverdue = new Date(dueDate).getTime() < Date.now();
    const newSchedule = {
      id,
      title,
      frequency,
      category,
      area,
      priority,
      assignedTo,
      dueDate,
      checklist: checklist.map((label, idx) => ({
        id: `chk-${Date.now()}-${idx}`,
        label,
        checked: false,
      })),
      status: isOverdue ? 'Overdue' : 'Upcoming',
      lastCompletedAt: null,
      afterPhoto: null,
      completionRemarks: '',
    };

    setState((prev) => ({
      ...prev,
      schedules: [newSchedule, ...prev.schedules],
      nextScheduleNumber: prev.nextScheduleNumber + 1,
      activityLogs: [
        {
          id: `act-${Date.now()}`,
          action: 'Schedule Created',
          detail: `${currentUser.name} created ${frequency} schedule "${title}" (${area})`,
          actorId: currentUser.id,
          taskId: null,
          timestamp: nowIso,
        },
        ...prev.activityLogs,
      ],
    }));
    showToast(`${frequency} schedule ${id} created`, 'success');
  };

  const toggleScheduleChecklistItem = (scheduleId, itemId) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) =>
        s.id === scheduleId
          ? {
              ...s,
              checklist: s.checklist.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
              ),
            }
          : s
      ),
    }));
  };

  const completeScheduleWithProof = (scheduleId, afterPhoto, remarks) => {
    if (!afterPhoto) {
      showToast('Please attach photo proof to complete scheduled checklist.', 'error');
      return false;
    }
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const target = prev.schedules.find((s) => s.id === scheduleId);
      if (!target) return prev;

      // Advance next due date based on frequency
      const baseDate = new Date();
      if (target.frequency === 'Daily') baseDate.setDate(baseDate.getDate() + 1);
      else if (target.frequency === 'Weekly') baseDate.setDate(baseDate.getDate() + 7);
      else baseDate.setMonth(baseDate.getMonth() + 1);

      const schedules = prev.schedules.map((s) =>
        s.id === scheduleId
          ? {
              ...s,
              status: 'Completed',
              lastCompletedAt: nowIso,
              afterPhoto,
              completionRemarks: remarks || 'Scheduled inspection completed with photo proof.',
              nextDueDate: baseDate.toISOString(),
            }
          : s
      );

      const log = {
        id: `act-${Date.now()}`,
        action: 'Schedule Completed',
        detail: `${currentUser.name} completed ${target.frequency} checklist ${scheduleId} (${target.area}) with photo proof`,
        actorId: currentUser.id,
        taskId: null,
        timestamp: nowIso,
      };

      const notif = {
        id: `n-${Date.now()}`,
        type: 'task_completed',
        title: `Recurring Task Completed: ${scheduleId}`,
        message: `${currentUser.name} completed "${target.title}" at ${target.area}.`,
        taskId: null,
        chatId: null,
        targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR],
        targetUserIds: ['u-sup', 'u-admin'],
        readBy: [],
        createdAt: nowIso,
      };

      return {
        ...prev,
        schedules,
        activityLogs: [log, ...prev.activityLogs],
        notifications: [notif, ...prev.notifications],
      };
    });
    showToast(`Schedule ${scheduleId} completed with photo proof!`, 'success');
    return true;
  };

  const simulateScheduledTaskGeneration = (scheduleId = null) => {
    const nowIso = new Date().toISOString();
    const candidates = scheduleId
      ? state.schedules.filter((s) => s.id === scheduleId)
      : state.schedules.filter((s) => s.status !== 'Completed').slice(0, 2);

    if (candidates.length === 0) {
      showToast('No active schedules to generate tasks from.', 'warning');
      return;
    }

    let taskCounter = state.nextTaskNumber;
    const generatedTasks = [];
    const generatedNotifs = [];
    const generatedLogs = [];

    candidates.forEach((sch, index) => {
      const taskId = `TSK-${taskCounter++}`;
      const checklistSummary = sch.checklist.map((c) => `• ${c.label}`).join('\n');
      const assignee = getUserById(sch.assignedTo);
      const dueIso =
        sch.status === 'Overdue'
          ? new Date(Date.now() - 30 * 60000).toISOString()
          : new Date(Date.now() + 6 * 3600 * 1000).toISOString();

      generatedTasks.push({
        id: taskId,
        category: sch.category,
        location: sch.area,
        description: `[${sch.frequency} Scheduled] ${sch.title}\nChecklist:\n${checklistSummary}`,
        priority: sch.priority,
        status: assignee ? 'Assigned' : 'Unassigned',
        reportedBy: 'u-sup',
        reportedAt: nowIso,
        dueAt: dueIso,
        assignedTo: assignee ? assignee.id : null,
        assignedAt: assignee ? nowIso : null,
        acceptedAt: null,
        startedAt: null,
        completedAt: null,
        beforePhoto: null,
        afterPhoto: null,
        progressPhotos: [],
        workNotes: [],
        completionRemarks: '',
        reopenHistory: [],
        source: `Recurring (${sch.id})`,
      });

      generatedNotifs.push({
        id: `n-${Date.now()}-sch-${index}`,
        type: 'auto_assigned',
        title: `Scheduled Task Generated: ${taskId}`,
        message: `${sch.frequency} task "${sch.title}" dispatched to ${assignee?.name || 'Supervisor queue'}.`,
        taskId,
        chatId: null,
        targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.STAFF],
        targetUserIds: [assignee?.id, 'u-sup', 'u-admin'].filter(Boolean),
        readBy: [],
        createdAt: nowIso,
      });

      generatedLogs.push({
        id: `act-${Date.now()}-sch-${index}`,
        action: 'Scheduled Task Generated',
        detail: `Generated ${taskId} from ${sch.frequency} schedule ${sch.id} (${sch.area})`,
        actorId: currentUser.id,
        taskId,
        timestamp: nowIso,
      });
    });

    setState((prev) => ({
      ...prev,
      tasks: [...generatedTasks, ...prev.tasks],
      notifications: [...generatedNotifs, ...prev.notifications],
      activityLogs: [...generatedLogs, ...prev.activityLogs],
      nextTaskNumber: taskCounter,
    }));

    showToast(
      `Generated ${generatedTasks.length} live task(s) from recurring schedules!`,
      'success'
    );
  };

  // Communication / Chat
  const sendChatMessage = (chatId, text, image = null) => {
    if (!text?.trim() && !image) return;
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const targetChat = prev.chats.find((c) => c.id === chatId);
      if (!targetChat) return prev;

      const msg = {
        id: `m-${Date.now()}`,
        senderId: currentUser.id,
        text: text?.trim() || '',
        image,
        createdAt: nowIso,
      };

      const nextUnread = { ...(targetChat.unreadBy || {}) };
      targetChat.members.forEach((memberId) => {
        if (memberId !== currentUser.id) {
          nextUnread[memberId] = (nextUnread[memberId] || 0) + 1;
        }
      });

      const chats = prev.chats.map((c) =>
        c.id === chatId ? { ...c, messages: [...c.messages, msg], unreadBy: nextUnread } : c
      );

      const chatLabel =
        targetChat.type === 'group' ? targetChat.name : `DM with ${currentUser.name}`;

      const notif = {
        id: `n-${Date.now()}`,
        type: 'new_message',
        title: `New Message in ${chatLabel}`,
        message: `${currentUser.name}: ${text?.trim() || 'Sent an image attachment'}`,
        taskId: null,
        chatId,
        targetRoles: Object.values(ROLES),
        targetUserIds: targetChat.members.filter((m) => m !== currentUser.id),
        readBy: [],
        createdAt: nowIso,
      };

      return {
        ...prev,
        chats,
        notifications: [notif, ...prev.notifications],
      };
    });
  };

  const markChatAsRead = (chatId) => {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === chatId
          ? { ...c, unreadBy: { ...(c.unreadBy || {}), [prev.currentUserId]: 0 } }
          : c
      ),
    }));
  };

  const openOrCreateDM = (otherUserId) => {
    const existing = state.chats.find(
      (c) =>
        c.type === 'dm' &&
        c.members.includes(currentUser.id) &&
        c.members.includes(otherUserId) &&
        c.members.length === 2
    );
    if (existing) {
      markChatAsRead(existing.id);
      return existing.id;
    }

    const newId = `chat-dm-${Date.now()}`;
    const newChat = {
      id: newId,
      type: 'dm',
      name: null,
      members: [currentUser.id, otherUserId],
      unreadBy: {},
      messages: [],
    };
    setState((prev) => ({
      ...prev,
      chats: [newChat, ...prev.chats],
    }));
    return newId;
  };

  const createGroupChat = (name, memberIds) => {
    const uniqueMembers = Array.from(new Set([currentUser.id, ...memberIds]));
    const newId = `chat-grp-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const newGroup = {
      id: newId,
      type: 'group',
      name: name.trim(),
      members: uniqueMembers,
      unreadBy: Object.fromEntries(
        uniqueMembers.filter((m) => m !== currentUser.id).map((m) => [m, 1])
      ),
      messages: [
        {
          id: `m-${Date.now()}`,
          senderId: currentUser.id,
          text: `Created group "${name.trim()}" with ${uniqueMembers.length} studio members.`,
          image: null,
          createdAt: nowIso,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      chats: [newGroup, ...prev.chats],
      activityLogs: [
        {
          id: `act-${Date.now()}`,
          action: 'Group Chat Created',
          detail: `${currentUser.name} created group "${name.trim()}"`,
          actorId: currentUser.id,
          taskId: null,
          timestamp: nowIso,
        },
        ...prev.activityLogs,
      ],
    }));
    showToast(`Group "${name.trim()}" created!`, 'success');
    return newId;
  };

  const simulateIncomingMessage = () => {
    const nowIso = new Date().toISOString();
    const otherUsers = state.users.filter((u) => u.id !== currentUser.id);
    const sender = otherUsers[Math.floor(Math.random() * otherUsers.length)] || state.users[1];
    const targetChat =
      state.chats.find((c) => c.members.includes(currentUser.id) && c.members.includes(sender.id)) ||
      state.chats[0];

    if (!targetChat) return;

    const sampleTexts = [
      'Render node rack 3 cooling looks stable now. Can we inspect the door seal?',
      'Client screening starts in 30 minutes — please confirm Suite 2 is ready.',
      'Uploaded the latest inspection update. Let me know if anything else is needed!',
      'Heads up team: delivery carts coming through Main Lobby at 2:30 PM.',
    ];
    const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];

    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === targetChat.id
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  senderId: sender.id,
                  text: randomText,
                  image: null,
                  createdAt: nowIso,
                },
              ],
              unreadBy: {
                ...(c.unreadBy || {}),
                [prev.currentUserId]: ((c.unreadBy || {})[prev.currentUserId] || 0) + 1,
              },
            }
          : c
      ),
      notifications: [
        {
          id: `n-${Date.now()}`,
          type: 'new_message',
          title: `New Message from ${sender.name}`,
          message: randomText,
          taskId: null,
          chatId: targetChat.id,
          targetRoles: Object.values(ROLES),
          targetUserIds: [prev.currentUserId],
          readBy: [],
          createdAt: nowIso,
        },
        ...prev.notifications,
      ],
    }));
    showToast(`Simulated incoming message from ${sender.name}`, 'info');
  };

  // Notifications
  const markNotificationRead = (notifId) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId && !n.readBy.includes(prev.currentUserId)
          ? { ...n, readBy: [...n.readBy, prev.currentUserId] }
          : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.readBy.includes(prev.currentUserId)
          ? n
          : { ...n, readBy: [...n.readBy, prev.currentUserId] }
      ),
    }));
    showToast('All notifications marked as read', 'success');
  };

  const triggerOverdueCheck = () => {
    const overdueTasks = state.tasks.filter((t) => isTaskOverdue(t));
    if (overdueTasks.length === 0) {
      showToast('No overdue tasks detected right now.', 'info');
      return;
    }
    const first = overdueTasks[0];
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `n-${Date.now()}-od`,
          type: 'task_overdue',
          title: `SLA Overdue Alert: ${first.id}`,
          message: `${first.category} at ${first.location} requires immediate attention.`,
          taskId: first.id,
          chatId: null,
          targetRoles: [ROLES.ADMIN, ROLES.SUPERVISOR, ROLES.STAFF],
          targetUserIds: [first.assignedTo, 'u-sup', 'u-admin'].filter(Boolean),
          readBy: [],
          createdAt: nowIso,
        },
        ...prev.notifications,
      ],
    }));
    showToast(`Sent overdue SLA alert for ${first.id}`, 'warning');
  };

  const resetDemoData = () => {
    const fresh = createSeedData();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    showToast('Demo data reset to clean VFX Studio baseline', 'success');
  };

  const unreadChatCount = useMemo(() => {
    return state.chats.reduce((sum, chat) => {
      if (!chat.members.includes(currentUser.id)) return sum;
      return sum + ((chat.unreadBy || {})[currentUser.id] || 0);
    }, 0);
  }, [state.chats, currentUser.id]);

  const userNotifications = useMemo(() => {
    return state.notifications.filter(
      (n) =>
        n.targetUserIds?.includes(currentUser.id) ||
        n.targetRoles?.includes(currentUser.role)
    );
  }, [state.notifications, currentUser.id, currentUser.role]);

  const unreadNotificationCount = useMemo(
    () => userNotifications.filter((n) => !n.readBy.includes(currentUser.id)).length,
    [userNotifications, currentUser.id]
  );

  const value = {
    state,
    currentUser,
    staffUsers,
    toast,
    unreadChatCount,
    userNotifications,
    unreadNotificationCount,
    getUserById,
    getActiveTaskCountForUser,
    switchUser,
    switchRole,
    toggleStaffAvailability,
    reportIssue,
    assignTaskManually,
    acceptTask,
    startWorkTask,
    addWorkNote,
    addProgressPhoto,
    completeTaskWithProof,
    reopenTask,
    createSchedule,
    toggleScheduleChecklistItem,
    completeScheduleWithProof,
    simulateScheduledTaskGeneration,
    sendChatMessage,
    markChatAsRead,
    openOrCreateDM,
    createGroupChat,
    simulateIncomingMessage,
    markNotificationRead,
    markAllNotificationsRead,
    triggerOverdueCheck,
    resetDemoData,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
