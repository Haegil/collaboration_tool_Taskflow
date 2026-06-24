import { FileText, GitBranch, History, LayoutGrid, MessageSquare, Settings } from 'lucide-react';

export const columns = [
  { key: 'TODO', label: 'TODO', tone: 'neutral' },
  { key: 'DOING', label: 'DOING', tone: 'warning' },
  { key: 'DONE', label: 'DONE', tone: 'success' },
];

export const navItems = [
  { key: 'board', label: '대시보드', eyebrow: 'Dashboard', title: '프로젝트 대시보드', icon: LayoutGrid, path: '/board' },
  { key: 'documents', label: '문서', eyebrow: 'Documents', title: '문서 탐색기', icon: FileText, path: '/documents' },
  { key: 'messages', label: '메시지', eyebrow: 'Messages', title: '프로젝트 메시지', icon: MessageSquare, path: '/messages' },
  { key: 'versionControl', label: '형상 관리', eyebrow: 'Version Control', title: '저장소 연결', icon: GitBranch, path: '/version-control' },
  { key: 'activities', label: '최근 활동', eyebrow: 'Activity', title: '최근 활동', icon: History, path: '/activities' },
  { key: 'settings', label: '설정', eyebrow: 'Settings', title: '프로젝트 설정', icon: Settings, path: '/settings' },
];

export const workspaceTabLabels = Object.fromEntries(navItems.map((item) => [item.key, item.label]));
export const expandedSidebarWidth = 260;

export const allStatusFilters = columns.map((column) => column.key);

export const boardViews = [
  { key: 'board', label: '보드' },
  { key: 'timeline', label: '타임라인' },
  { key: 'list', label: '리스트' },
  { key: 'report', label: '리포트' },
];

export const emptyTaskForm = {
  title: '',
  description: '',
  startDate: '',
  dueDate: '',
  completedDate: '',
};

export const emptyDocumentForm = {
  title: '',
  content: '',
  pinned: false,
  taskId: '',
  type: 'DOCUMENT',
  parentId: '',
};

export const emptyMessageForm = {
  content: '',
};

export function calculateProgress(groupedTasks, totalTasks) {
  if (totalTasks === 0) {
    return 0;
  }

  return Math.round((groupedTasks.DONE.length / totalTasks) * 100);
}

export function formatDateTime(value) {
  if (!value) {
    return '시간 정보 없음';
  }

  return new Intl.DateTimeFormat('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function groupTasksByStatus(taskList) {
  const groups = Object.fromEntries(columns.map((column) => [column.key, []]));

  taskList.forEach((task) => {
    if (groups[task.status]) {
      groups[task.status].push(task);
    }
  });

  columns.forEach((column) => {
    groups[column.key].sort((first, second) => first.position - second.position);
  });

  return groups;
}

export function formatDate(value) {
  if (!value) {
    return '미지정';
  }

  return new Intl.DateTimeFormat('ko-KR', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${String(value).slice(0, 10)}T00:00:00`));
}

export function toDateInputValue(value) {
  return value ? String(value).slice(0, 10) : '';
}

export function getTodayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

export function toDateOnly(value) {
  if (!value) {
    return null;
  }

  return String(value).slice(0, 10);
}

export function toDate(value) {
  const dateOnly = toDateOnly(value);
  return dateOnly ? new Date(`${dateOnly}T00:00:00`) : null;
}

export function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function getDaysBetween(startDate, endDate) {
  const dayMs = 24 * 60 * 60 * 1000;
  return Math.round((endDate.getTime() - startDate.getTime()) / dayMs);
}

export function getTaskStartDate(task) {
  return toDate(task.startDate) ?? toDate(task.createdAt) ?? new Date();
}

export function getTaskEndDate(task) {
  return toDate(task.completedDate) ?? toDate(task.dueDate) ?? getTaskStartDate(task);
}

export function getTaskTimelineEndDate(task) {
  const dueDate = toDate(task.dueDate);
  const completedDate = toDate(task.completedDate);
  const today = toDate(toDateOnly(new Date().toISOString()));

  if (dueDate && task.status !== 'DONE' && today && dueDate < today) {
    return today;
  }

  return completedDate ?? dueDate ?? getTaskStartDate(task);
}

export function getTaskDateLabel(task) {
  const start = task.startDate ? formatDate(task.startDate) : '시작 미지정';
  const due = task.dueDate ? formatDate(task.dueDate) : '마감 미지정';
  const completed = task.completedDate ? `완료 ${formatDate(task.completedDate)}` : null;
  return completed ? `${start} - ${due} · ${completed}` : `${start} - ${due}`;
}

export function normalizeTaskFormDates(form) {
  return {
    completedDate: form.completedDate || null,
    dueDate: form.dueDate || null,
    startDate: form.startDate || null,
  };
}

export function isOverdue(task) {
  const today = toDate(toDateOnly(new Date().toISOString()));
  const dueDate = toDate(task.dueDate);
  return Boolean(dueDate && today && task.status !== 'DONE' && dueDate < today);
}

export function buildTaskMovePreview(taskList, activeTaskId, targetStatus, targetIndex) {
  const activeTask = taskList.find((task) => task.id === activeTaskId);

  if (!activeTask || !targetStatus) {
    return taskList;
  }

  const groups = groupTasksByStatus(taskList);
  const sourceStatus = activeTask.status;
  const withoutActive = groups[sourceStatus].filter((task) => task.id !== activeTask.id);
  groups[sourceStatus] = withoutActive;

  const targetTasks = groups[targetStatus].filter((task) => task.id !== activeTask.id);
  const boundedIndex = Math.max(0, Math.min(targetIndex, targetTasks.length));
  targetTasks.splice(boundedIndex, 0, { ...activeTask, status: targetStatus });
  groups[targetStatus] = targetTasks;

  return columns.flatMap((column) =>
    groups[column.key].map((task, position) => ({
      ...task,
      position,
      status: column.key,
    })),
  );
}

export function filterTasks(taskList, searchQuery, statusFilters) {
  const keyword = searchQuery.trim().toLowerCase();
  const enabledStatuses = new Set(statusFilters);

  return taskList.filter((task) => {
    const matchesStatus = enabledStatuses.has(task.status);

    if (!matchesStatus) {
      return false;
    }

    if (!keyword) {
      return true;
    }

    return `${task.title} ${task.description ?? ''}`.toLowerCase().includes(keyword);
  });
}

export function applyTaskEvent(taskList, event) {
  if (!event?.type || !event.taskId) {
    return taskList;
  }

  if (event.type === 'TASK_DELETED') {
    return taskList.filter((task) => task.id !== event.taskId);
  }

  if (!event.task) {
    return taskList;
  }

  const exists = taskList.some((task) => task.id === event.task.id);

  if (!exists) {
    return [...taskList, event.task];
  }

  return taskList.map((task) => (task.id === event.task.id ? event.task : task));
}

export function applyMessageEvent(messageList, event) {
  if (!event?.type || !event.messageId) {
    return messageList;
  }

  if (event.type === 'MESSAGE_DELETED') {
    return messageList.filter((message) => message.id !== event.messageId);
  }

  if (event.type === 'MESSAGE_CREATED' && event.message) {
    if (messageList.some((message) => message.id === event.message.id)) {
      return messageList;
    }
    return [...messageList, event.message];
  }

  return messageList;
}

export function applyDocumentEvent(documentList, event) {
  if (!event?.type || !event.documentId) {
    return documentList;
  }

  if (event.type === 'DOCUMENT_DELETED') {
    const deletedIds = collectDocumentTreeIds(documentList, event.documentId);
    return documentList.filter((document) => !deletedIds.has(document.id));
  }

  if (!event.document) {
    return documentList;
  }

  const exists = documentList.some((document) => document.id === event.document.id);
  return exists
    ? documentList.map((document) => (document.id === event.document.id ? event.document : document))
    : [...documentList, event.document];
}

export function upsertMember(memberList, nextMember) {
  const exists = memberList.some((member) => member.id === nextMember.id);
  return exists
    ? memberList.map((member) => (member.id === nextMember.id ? nextMember : member))
    : [...memberList, nextMember];
}

export function hasUnseenDocument(node, unseenDocumentIds) {
  return unseenDocumentIds.includes(node.document.id)
    || node.children.some((child) => hasUnseenDocument(child, unseenDocumentIds));
}

const recentMessageMembersStorageKey = 'taskflow-recent-message-members';

export function readRecentMessageMembers() {
  try {
    return JSON.parse(window.localStorage.getItem(recentMessageMembersStorageKey) || '{}');
  } catch {
    return {};
  }
}

export function storeRecentMessageMember(projectId, memberUserId) {
  if (!projectId || !memberUserId) {
    return;
  }
  window.localStorage.setItem(recentMessageMembersStorageKey, JSON.stringify({
    ...readRecentMessageMembers(),
    [projectId]: memberUserId,
  }));
}

export function upsertTask(taskList, nextTask) {
  const exists = taskList.some((task) => task.id === nextTask.id);

  if (!exists) {
    return [...taskList, nextTask];
  }

  return taskList.map((task) => (task.id === nextTask.id ? nextTask : task));
}

export function filterListTasks(taskList, dateFilter) {
  const today = toDate(toDateOnly(new Date().toISOString()));
  const nextSevenDays = today ? addDays(today, 7) : null;

  return taskList.filter((task) => {
    if (dateFilter === 'overdue') {
      return isOverdue(task);
    }

    if (dateFilter === 'dueSoon') {
      const dueDate = toDate(task.dueDate);
      return Boolean(dueDate && today && nextSevenDays && dueDate >= today && dueDate <= nextSevenDays);
    }

    if (dateFilter === 'noDate') {
      return !task.startDate && !task.dueDate && !task.completedDate;
    }

    return true;
  });
}

export function sortListTasks(taskList, sortKey) {
  const nextTasks = [...taskList];

  nextTasks.sort((first, second) => {
    if (sortKey === 'titleAsc') {
      return first.title.localeCompare(second.title, 'ko-KR');
    }

    if (sortKey === 'dueAsc') {
      return (toDate(first.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER) - (toDate(second.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER);
    }

    if (sortKey === 'statusAsc') {
      return columns.findIndex((column) => column.key === first.status) - columns.findIndex((column) => column.key === second.status);
    }

    return new Date(second.updatedAt ?? second.createdAt).getTime() - new Date(first.updatedAt ?? first.createdAt).getTime();
  });

  return nextTasks;
}

export function buildTimelineRows(taskList, rangeDays) {
  const rangeStart = toDate(toDateOnly(new Date().toISOString()));
  const rangeEnd = addDays(rangeStart, rangeDays - 1);
  const headers = Array.from({ length: rangeDays }, (_, index) => {
    const date = addDays(rangeStart, index);
    return {
      key: date.toISOString().slice(0, 10),
      label: rangeDays === 7 ? new Intl.DateTimeFormat('ko-KR', { weekday: 'short', day: 'numeric' }).format(date) : `${date.getDate()}`,
    };
  });

  const rows = taskList
    .map((task) => {
      const startDate = getTaskStartDate(task);
      const dueDate = toDate(task.dueDate);
      const plannedEndDate = dueDate ?? getTaskEndDate(task);
      const timelineEndDate = getTaskTimelineEndDate(task);

      if (timelineEndDate < rangeStart || startDate > rangeEnd) {
        return null;
      }

      const hasPlannedSegment = plannedEndDate >= rangeStart && startDate <= rangeEnd;
      const plannedStartIndex = hasPlannedSegment ? Math.max(0, getDaysBetween(rangeStart, startDate)) : null;
      const plannedEndIndex = hasPlannedSegment ? Math.min(rangeDays - 1, getDaysBetween(rangeStart, plannedEndDate)) : null;
      const overdueStartDate = dueDate ? addDays(dueDate, 1) : null;
      const hasOverdueSegment = Boolean(overdueStartDate && timelineEndDate >= overdueStartDate && timelineEndDate >= rangeStart && overdueStartDate <= rangeEnd);

      return {
        overdueEndIndex: hasOverdueSegment ? Math.min(rangeDays - 1, getDaysBetween(rangeStart, timelineEndDate)) : null,
        overdueStartIndex: hasOverdueSegment ? Math.max(0, getDaysBetween(rangeStart, overdueStartDate)) : null,
        plannedEndIndex,
        plannedStartIndex,
        task,
      };
    })
    .filter(Boolean);

  return { headers, rows };
}

export function buildReport(tasks) {
  const grouped = groupTasksByStatus(tasks);
  const total = tasks.length;
  const completed = grouped.DONE.length;
  const overdue = tasks.filter(isOverdue).length;
  const today = toDate(toDateOnly(new Date().toISOString()));
  const nextSevenDays = today ? addDays(today, 7) : null;
  const dueSoon = tasks.filter((task) => {
    const dueDate = toDate(task.dueDate);
    return Boolean(dueDate && today && nextSevenDays && dueDate >= today && dueDate <= nextSevenDays && task.status !== 'DONE');
  }).length;
  const datedTasks = tasks.filter((task) => task.startDate || task.dueDate || task.completedDate).length;

  return {
    completed,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
    datedTasks,
    dueSoon,
    overdue,
    total,
  };
}

export function buildDocumentTree(documents, query) {
  const documentIds = new Set(documents.map((document) => document.id));
  const childrenByParent = new Map();
  const keyword = query.trim().toLowerCase();

  documents.forEach((document) => {
    const parentId = document.parentId && documentIds.has(document.parentId) ? document.parentId : null;
    const children = childrenByParent.get(parentId) ?? [];
    children.push(document);
    childrenByParent.set(parentId, children);
  });

  const sortItems = (items) =>
    [...items].sort(
      (first, second) =>
        Number(first.type !== 'FOLDER') - Number(second.type !== 'FOLDER')
        || first.sortOrder - second.sortOrder
        || first.title.localeCompare(second.title, 'ko'),
    );

  const buildNodes = (parentId, visited) =>
    sortItems(childrenByParent.get(parentId) ?? []).flatMap((document) => {
      if (visited.has(document.id)) {
        return [];
      }

      const nextVisited = new Set(visited);
      nextVisited.add(document.id);
      const children = buildNodes(document.id, nextVisited);
      const matches = !keyword
        || `${document.title} ${document.content ?? ''} ${document.taskTitle ?? ''}`.toLowerCase().includes(keyword);

      return matches || children.length > 0 ? [{ children, document }] : [];
    });

  return buildNodes(null, new Set());
}

export function collectDocumentTreeIds(documents, rootId) {
  const ids = new Set([rootId]);
  let changed = true;

  while (changed) {
    changed = false;
    documents.forEach((document) => {
      if (document.parentId && ids.has(document.parentId) && !ids.has(document.id)) {
        ids.add(document.id);
        changed = true;
      }
    });
  }

  return ids;
}

