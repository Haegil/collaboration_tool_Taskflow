import {
  Check,
  FolderKanban,
  Info,
  Pencil,
  Pin,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { getApiErrorMessage } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { DashboardTopbar } from './components/layout/DashboardTopbar';
import { ConfirmDeleteDialog, HelpModal, ProjectDetailModal } from './components/modals/DashboardSupportModals';
import { DashboardSidebar } from './components/sidebar/DashboardSidebar';
import {
  resetBoardFilters,
  selectDashboardUi,
  setActiveBoardView as setActiveBoardViewAction,
  setFilterMenuOpen,
  setListDateFilter as setListDateFilterAction,
  setListSort as setListSortAction,
  setSearchQuery as setSearchQueryAction,
  setSelectedProjectId as setSelectedProjectIdAction,
  setSidebarCollapsed,
  setTimelineRange as setTimelineRangeAction,
  toggleSidebarCollapsed,
  toggleStatusFilter as toggleStatusFilterAction,
} from './dashboardUiSlice';
import {
  createProjectDocument,
  createProjectImageMessage,
  createProjectMessage,
  createProjectMessageImageUploadUrl,
  deleteProjectDocument,
  deleteProjectMessage,
  getProjectActivities,
  getProjectDocuments,
  getProjectMessages,
  uploadProjectMessageImage,
  updateProjectDocument,
} from './collaborationApi';
import {
  acceptMemberInvitation,
  createProject,
  deleteProject,
  getMemberInvitations,
  getProjectMembers,
  getProjects,
  inviteProjectMember,
  rejectMemberInvitation,
  removeProjectMember,
  updateProject,
  updateProjectSettings,
  updateProjectMemberRole,
} from './projectApi';
import {
  getRepositoryBranches,
  getRepositoryConnection,
  getRepositoryFile,
  getRepositoryTree,
  saveRepositoryConnection,
} from './githubApi';
import { createTask, deleteTask, getProjectTasks, reorderProjectTasks, updateTask } from './taskApi';
import { createTaskSocketClient } from './taskSocket';
import {
  allStatusFilters,
  applyDocumentEvent,
  applyMessageEvent,
  applyTaskEvent,
  boardViews,
  buildDocumentTree,
  buildReport,
  buildTaskMovePreview,
  buildTimelineRows,
  calculateProgress,
  collectDocumentTreeIds,
  columns,
  emptyDocumentForm,
  emptyMessageForm,
  emptyTaskForm,
  filterListTasks,
  filterTasks,
  formatDate,
  formatDateTime,
  getTaskDateLabel,
  getTodayInputValue,
  groupTasksByStatus,
  isOverdue,
  navItems,
  normalizeTaskFormDates,
  readRecentMessageMembers,
  sortListTasks,
  storeRecentMessageMember,
  toDateInputValue,
  upsertMember,
  upsertTask,
  workspaceTabLabels,
} from './dashboardUtils';

function describeStatusIssue(scope, message) {
  if (message.includes('데이터베이스')) {
    return `${scope}: 서버가 데이터베이스 연결에 실패했습니다. Render/Supabase 연결 상태와 DB 풀 설정을 확인해주세요.`;
  }

  return `${scope}: ${message}`;
}

function buildStatusTooltip({ memberError, projectError, socketError, socketStatus, taskError }) {
  if (projectError) {
    return describeStatusIssue('프로젝트 작업 문제', projectError);
  }

  if (taskError) {
    return describeStatusIssue('카드 데이터 문제', taskError);
  }

  if (memberError) {
    return describeStatusIssue('멤버 관리 문제', memberError);
  }

  if (socketError) {
    return describeStatusIssue('실시간 연결 문제', socketError);
  }

  if (socketStatus === 'connecting') {
    return '실시간 채널에 연결 중입니다.';
  }

  if (socketStatus === 'connected') {
    return '실시간 연결중';
  }

  return '실시간 연결을 확인해주세요.';
}

function getRoleInitial(role) {
  return role === 'EDITOR' ? 'E' : role === 'VIEWER' ? 'V' : 'O';
}

const MESSAGE_IMAGE_MAX_SIZE_BYTES = 3 * 1024 * 1024;
const MESSAGE_IMAGE_ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function getHelpContent(activeView, selectedProject, selectedProjectRole) {
  if (!selectedProject) {
    return {
      title: '프로젝트 선택',
      items: [
        '왼쪽 사이드바에서 프로젝트를 선택하거나 새 프로젝트를 만들 수 있습니다.',
        '프로젝트를 선택하면 보드, 타임라인, 리스트, 리포트 탭이 표시됩니다.',
        '사이드바의 O/E/V 표시는 해당 프로젝트에서의 내 권한입니다.',
      ],
    };
  }

  const commonItems = [
    `현재 프로젝트 권한은 ${selectedProjectRole}입니다.`,
    '프로젝트 이름 옆 상태 점은 데이터 요청과 실시간 연결 상태를 함께 나타냅니다.',
    '사이드바의 붉은 숫자와 카드의 느낌표는 아직 확인하지 않은 변경 사항입니다.',
  ];

  if (activeView === 'timeline') {
    return {
      title: '타임라인',
      items: [
        ...commonItems,
        '카드의 시작일, 마감일, 완료일을 기준으로 기간 막대를 표시합니다.',
        '7일/30일 범위를 전환할 수 있고, 지연 구간은 별도 막대로 표시됩니다.',
        '카드 상세는 행 전체가 아니라 막대를 클릭했을 때 열립니다.',
      ],
    };
  }

  if (activeView === 'list') {
    return {
      title: '리스트',
      items: [
        ...commonItems,
        '검색, 상태 필터, 날짜 필터, 정렬을 조합해 카드를 표 형태로 확인합니다.',
        '검색어가 있을 때 검색 input 오른쪽에 결과 수 또는 결과 없음 문구가 표시됩니다.',
      ],
    };
  }

  if (activeView === 'report') {
    return {
      title: '리포트',
      items: [
        ...commonItems,
        '완료율, 지연 카드, 7일 내 마감, 일정 입력률을 요약합니다.',
        'TODO/DOING/DONE 분포로 현재 프로젝트 진행 상태를 빠르게 확인합니다.',
      ],
    };
  }

  return {
    title: '보드',
    items: [
      ...commonItems,
      'OWNER와 EDITOR는 카드를 만들고 수정, 삭제, 이동할 수 있습니다.',
      'VIEWER는 카드를 조회하고 실시간 변경을 확인할 수 있습니다.',
      '검색 또는 필터가 적용된 상태에서는 숨겨진 카드의 순서 충돌을 막기 위해 Drag & Drop이 비활성화됩니다.',
    ],
  };
}

export function DashboardPage() {
  const { user, logout } = useAuth();
  const dispatch = useAppDispatch();
  const {
    activeBoardView,
    isFilterMenuOpen,
    isSidebarCollapsed,
    listDateFilter,
    listSort,
    searchQuery,
    selectedProjectId,
    statusFilters,
    timelineRange,
  } = useAppSelector(selectDashboardUi);
  const location = useLocation();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [projectForm, setProjectForm] = useState({ name: '', description: '' });
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [isSubmittingProject, setIsSubmittingProject] = useState(false);
  const [deletingProjectId, setDeletingProjectId] = useState(null);
  const [projectError, setProjectError] = useState('');
  const [members, setMembers] = useState([]);
  const [memberForm, setMemberForm] = useState({ email: '', invitePassword: '', role: 'EDITOR' });
  const [isInviteFormOpen, setIsInviteFormOpen] = useState(false);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [isInvitingMember, setIsInvitingMember] = useState(false);
  const [memberActionId, setMemberActionId] = useState(null);
  const [memberError, setMemberError] = useState('');
  const [documents, setDocuments] = useState([]);
  const [documentForm, setDocumentForm] = useState(emptyDocumentForm);
  const [documentSearchQuery, setDocumentSearchQuery] = useState('');
  const [selectedDocumentId, setSelectedDocumentId] = useState(null);
  const [expandedDocumentFolderIds, setExpandedDocumentFolderIds] = useState([]);
  const [isDocumentModalOpen, setIsDocumentModalOpen] = useState(false);
  const [editingDocumentId, setEditingDocumentId] = useState(null);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [isSubmittingDocument, setIsSubmittingDocument] = useState(false);
  const [deletingDocumentId, setDeletingDocumentId] = useState(null);
  const [documentError, setDocumentError] = useState('');
  const [messages, setMessages] = useState([]);
  const [messageForm, setMessageForm] = useState(emptyMessageForm);
  const [selectedMessageMemberId, setSelectedMessageMemberId] = useState(null);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isUploadingMessageImage, setIsUploadingMessageImage] = useState(false);
  const [deletingMessageId, setDeletingMessageId] = useState(null);
  const [messageError, setMessageError] = useState('');
  const [unreadMessageIdsByConversation, setUnreadMessageIdsByConversation] = useState({});
  const [activities, setActivities] = useState([]);
  const [isLoadingActivities, setIsLoadingActivities] = useState(false);
  const [activityError, setActivityError] = useState('');
  const [repositoryConnection, setRepositoryConnection] = useState(null);
  const [repositoryBranches, setRepositoryBranches] = useState([]);
  const [repositoryTree, setRepositoryTree] = useState([]);
  const [selectedRepositoryFilePath, setSelectedRepositoryFilePath] = useState('');
  const [repositoryFile, setRepositoryFile] = useState(null);
  const [repositoryBranch, setRepositoryBranch] = useState('');
  const [isLoadingRepository, setIsLoadingRepository] = useState(false);
  const [isLoadingRepositoryTree, setIsLoadingRepositoryTree] = useState(false);
  const [isLoadingRepositoryFile, setIsLoadingRepositoryFile] = useState(false);
  const [isSavingRepository, setIsSavingRepository] = useState(false);
  const [repositoryError, setRepositoryError] = useState('');
  const [invitations, setInvitations] = useState([]);
  const [isInvitationMenuOpen, setIsInvitationMenuOpen] = useState(false);
  const [isLoadingInvitations, setIsLoadingInvitations] = useState(false);
  const [invitationActionId, setInvitationActionId] = useState(null);
  const [invitationPasswordById, setInvitationPasswordById] = useState({});
  const [invitationError, setInvitationError] = useState('');
  const [tasks, setTasks] = useState([]);
  const [taskForm, setTaskForm] = useState(emptyTaskForm);
  const [activeTaskColumn, setActiveTaskColumn] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [creatingTaskStatus, setCreatingTaskStatus] = useState(null);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [deletingTaskId, setDeletingTaskId] = useState(null);
  const [movingTaskId, setMovingTaskId] = useState(null);
  const [taskError, setTaskError] = useState('');
  const [taskFormError, setTaskFormError] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [activeDragTask, setActiveDragTask] = useState(null);
  const [previewTasks, setPreviewTasks] = useState(null);
  const [confirmRequest, setConfirmRequest] = useState(null);
  const [socketStatus, setSocketStatus] = useState('idle');
  const [socketError, setSocketError] = useState('');
  const [isOverviewHidden, setIsOverviewHidden] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [isProjectDetailModalOpen, setIsProjectDetailModalOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isDocumentRootMenuOpen, setIsDocumentRootMenuOpen] = useState(false);
  const [unseenTaskIdsByProject, setUnseenTaskIdsByProject] = useState({});
  const [unseenDocumentIdsByProject, setUnseenDocumentIdsByProject] = useState({});
  const [unreadDocumentProjectIds, setUnreadDocumentProjectIds] = useState([]);
  const localTaskActionIdsRef = useRef(new Set());
  const localMessageActionIdsRef = useRef(new Set());
  const selectedProjectIdRef = useRef(null);
  const selectedMessageMemberIdRef = useRef(null);
  const activeWorkspaceTabRef = useRef('board');
  const messageLoadKeyRef = useRef('');
  const memberLoadRequestIdRef = useRef(0);
  const modalPointerStartedOutsideRef = useRef(false);
  const workspaceScrollPositionsRef = useRef({});
  const workspaceScrollRef = useRef(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const resolveNextValue = useCallback((currentValue, nextValue) => (
    typeof nextValue === 'function' ? nextValue(currentValue) : nextValue
  ), []);

  const setSelectedProjectId = useCallback((nextValue) => {
    dispatch(setSelectedProjectIdAction(resolveNextValue(selectedProjectId, nextValue)));
  }, [dispatch, resolveNextValue, selectedProjectId]);

  const setSearchQuery = useCallback((nextValue) => {
    dispatch(setSearchQueryAction(resolveNextValue(searchQuery, nextValue)));
  }, [dispatch, resolveNextValue, searchQuery]);

  const setActiveBoardView = useCallback((nextValue) => {
    dispatch(setActiveBoardViewAction(resolveNextValue(activeBoardView, nextValue)));
  }, [activeBoardView, dispatch, resolveNextValue]);

  const setTimelineRange = useCallback((nextValue) => {
    dispatch(setTimelineRangeAction(resolveNextValue(timelineRange, nextValue)));
  }, [dispatch, resolveNextValue, timelineRange]);

  const setListSort = useCallback((nextValue) => {
    dispatch(setListSortAction(resolveNextValue(listSort, nextValue)));
  }, [dispatch, listSort, resolveNextValue]);

  const setListDateFilter = useCallback((nextValue) => {
    dispatch(setListDateFilterAction(resolveNextValue(listDateFilter, nextValue)));
  }, [dispatch, listDateFilter, resolveNextValue]);

  const setIsFilterMenuOpen = useCallback((nextValue) => {
    dispatch(setFilterMenuOpen(resolveNextValue(isFilterMenuOpen, nextValue)));
  }, [dispatch, isFilterMenuOpen, resolveNextValue]);

  const setIsSidebarCollapsed = useCallback((nextValue) => {
    dispatch(setSidebarCollapsed(resolveNextValue(isSidebarCollapsed, nextValue)));
  }, [dispatch, isSidebarCollapsed, resolveNextValue]);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) ?? null,
    [projects, selectedProjectId],
  );

  const projectIds = useMemo(() => projects.map((project) => project.id), [projects]);
  const projectSubscriptionKey = useMemo(() => projectIds.join(','), [projectIds]);
  const projectUnreadCounts = useMemo(() => {
    return Object.fromEntries(
      Object.entries(unseenTaskIdsByProject).map(([projectId, taskIds]) => [projectId, taskIds.length]),
    );
  }, [unseenTaskIdsByProject]);
  const chatMembers = useMemo(
    () => members.filter((member) => member.status === 'APPROVED' && Number(member.userId) !== Number(user?.id)),
    [members, user?.id],
  );
  const selectedMessageMember = useMemo(
    () => chatMembers.find((member) => member.userId === selectedMessageMemberId) ?? null,
    [chatMembers, selectedMessageMemberId],
  );
  const selectedProjectMessageUnreadCount = useMemo(() => Object.entries(unreadMessageIdsByConversation)
    .filter(([key]) => key.startsWith(`${selectedProjectId}:`))
    .reduce((total, [, messageIds]) => total + messageIds.length, 0), [selectedProjectId, unreadMessageIdsByConversation]);
  const unseenTaskIds = selectedProjectId ? unseenTaskIdsByProject[selectedProjectId] ?? [] : [];
  const unseenDocumentIds = selectedProjectId ? unseenDocumentIdsByProject[selectedProjectId] ?? [] : [];
  const documentTree = useMemo(() => buildDocumentTree(documents, documentSearchQuery), [documentSearchQuery, documents]);
  const documentSearchResults = useMemo(() => {
    const keyword = documentSearchQuery.trim().toLowerCase();
    if (!keyword) {
      return [];
    }

    return documents.filter((document) => (
      document.type === 'DOCUMENT'
      && `${document.title} ${document.content ?? ''}`.toLowerCase().includes(keyword)
    ));
  }, [documentSearchQuery, documents]);
  const selectedDocument = useMemo(
    () => documents.find((document) => document.id === selectedDocumentId) ?? null,
    [documents, selectedDocumentId],
  );
  const availableDocumentParents = useMemo(() => {
    const blockedIds = editingDocumentId ? collectDocumentTreeIds(documents, editingDocumentId) : new Set();
    return documents.filter((document) => document.type === 'FOLDER' && !blockedIds.has(document.id));
  }, [documents, editingDocumentId]);
  const activeWorkspaceTab = navItems.find((item) => location.pathname === item.path)?.key ?? 'board';
  const activeNavItem = navItems.find((item) => item.key === activeWorkspaceTab) ?? navItems[0];
  const isBoardWorkspace = activeWorkspaceTab === 'board';
  const workspaceTitle = workspaceTabLabels[activeWorkspaceTab] ?? '보드';

  useEffect(() => {
    activeWorkspaceTabRef.current = activeWorkspaceTab;
  }, [activeWorkspaceTab]);

  useEffect(() => {
    selectedMessageMemberIdRef.current = selectedMessageMemberId;
  }, [selectedMessageMemberId]);

  useEffect(() => {
    if (chatMembers.some((member) => member.userId === selectedMessageMemberId)) {
      return;
    }
    const recentMemberId = Number(readRecentMessageMembers()[selectedProjectId]);
    const recentMember = chatMembers.find((member) => Number(member.userId) === recentMemberId);
    setSelectedMessageMemberId(recentMember?.userId ?? chatMembers[0]?.userId ?? null);
  }, [chatMembers, selectedMessageMemberId, selectedProjectId]);

  useEffect(() => {
    if (activeWorkspaceTab !== 'documents' || !selectedProjectId) {
      return;
    }
    setUnreadDocumentProjectIds((current) => current.filter((projectId) => projectId !== selectedProjectId));
  }, [activeWorkspaceTab, selectedProjectId]);

  useEffect(() => {
    if (activeWorkspaceTab !== 'messages' || !selectedProjectId || !selectedMessageMemberId) {
      return;
    }
    setUnreadMessageIdsByConversation((current) => ({
      ...current,
      [`${selectedProjectId}:${selectedMessageMemberId}`]: [],
    }));
  }, [activeWorkspaceTab, selectedMessageMemberId, selectedProjectId]);

  const hasActiveFilters = searchQuery.trim() !== '' || statusFilters.length !== allStatusFilters.length;

  const visibleTasks = useMemo(() => {
    return filterTasks(tasks, searchQuery, statusFilters);
  }, [searchQuery, statusFilters, tasks]);

  const boardTasks = previewTasks ?? visibleTasks;

  const groupedTasks = useMemo(() => {
    return groupTasksByStatus(boardTasks);
  }, [boardTasks]);

  const listTasks = useMemo(() => {
    return sortListTasks(filterListTasks(visibleTasks, listDateFilter), listSort);
  }, [listDateFilter, listSort, visibleTasks]);

  const timelineData = useMemo(() => {
    return buildTimelineRows(visibleTasks, timelineRange);
  }, [timelineRange, visibleTasks]);

  const allGroupedTasks = useMemo(() => {
    return groupTasksByStatus(tasks);
  }, [tasks]);

  const report = useMemo(() => buildReport(tasks), [tasks]);

  const selectedTask = useMemo(() => {
    return tasks.find((task) => task.id === selectedTaskId) ?? null;
  }, [selectedTaskId, tasks]);

  const selectedProjectRole = selectedProject?.currentUserRole ?? 'OWNER';
  const canManageProject = selectedProjectRole === 'OWNER';
  const canEditTasks = selectedProjectRole === 'OWNER' || selectedProjectRole === 'EDITOR';
  const helpContent = useMemo(
    () => getHelpContent(activeBoardView, selectedProject, selectedProjectRole),
    [activeBoardView, selectedProject, selectedProjectRole],
  );

  const dashboardStats = useMemo(() => {
    const progress = calculateProgress(allGroupedTasks, tasks.length);

    return [
      {
        label: '진행률',
        value: `${progress}%`,
        detail: tasks.length === 0 ? '카드 없음' : `완료 ${allGroupedTasks.DONE.length} / 전체 ${tasks.length}`,
        tone: 'progress',
      },
      {
        label: 'TODO',
        value: allGroupedTasks.TODO.length,
        detail: '시작 대기',
        tone: 'neutral',
      },
      {
        label: 'DOING',
        value: allGroupedTasks.DOING.length,
        detail: '진행 중',
        tone: 'warning',
      },
      {
        label: 'DONE',
        value: allGroupedTasks.DONE.length,
        detail: '완료',
        tone: 'success',
      },
    ];
  }, [allGroupedTasks, tasks.length]);

  const hasNoProjects = !isLoadingProjects && projects.length === 0;
  const hasNoFilterResults = Boolean(
    selectedProject
      && tasks.length > 0
      && (visibleTasks.length === 0 || (activeBoardView === 'list' && listDateFilter !== 'all' && listTasks.length === 0)),
  );
  const searchResultCount = activeBoardView === 'list' ? listTasks.length : visibleTasks.length;
  const shouldShowSearchResultMessage = searchQuery.trim() !== '' || hasNoFilterResults;
  const isProjectBusy = isSubmittingProject || deletingProjectId !== null;
  const isDeletingProject = confirmRequest?.type === 'project' && deletingProjectId === confirmRequest.id;
  const isDeletingTask = confirmRequest?.type === 'task' && deletingTaskId === confirmRequest.id;
  const realtimeTone = socketStatus === 'connected' && !socketError ? 'connected' : 'disconnected';
  const realtimeTooltip = buildStatusTooltip({ memberError, projectError, socketError, socketStatus, taskError });

  const loadProjects = useCallback(async () => {
    setProjectError('');
    setIsLoadingProjects(true);

    try {
      const projectList = await getProjects();
      setProjects(projectList);
      setSelectedProjectId((currentId) => {
        if (projectList.some((project) => project.id === currentId)) {
          return currentId;
        }
        return projectList[0]?.id ?? null;
      });
    } catch (err) {
      setProjectError(getApiErrorMessage(err));
    } finally {
      setIsLoadingProjects(false);
    }
  }, [setSelectedProjectId]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const loadTasks = useCallback(async (projectId) => {
    if (!projectId) {
      setTasks([]);
      return;
    }

    setTaskError('');
    setIsLoadingTasks(true);

    try {
      const taskList = await getProjectTasks(projectId);
      setTasks(taskList);
    } catch (err) {
      setTaskError(getApiErrorMessage(err));
    } finally {
      setIsLoadingTasks(false);
    }
  }, []);

  const loadMembers = useCallback(async (projectId) => {
    const requestId = memberLoadRequestIdRef.current + 1;
    memberLoadRequestIdRef.current = requestId;

    if (!projectId) {
      setMembers([]);
      return;
    }

    setMemberError('');
    setIsLoadingMembers(true);

    try {
      const memberList = await getProjectMembers(projectId);
      if (memberLoadRequestIdRef.current === requestId) {
        setMembers(memberList);
      }
    } catch (err) {
      if (memberLoadRequestIdRef.current === requestId) {
        setMemberError(getApiErrorMessage(err));
      }
    } finally {
      if (memberLoadRequestIdRef.current === requestId) {
        setIsLoadingMembers(false);
      }
    }
  }, []);

  const loadInvitations = useCallback(async () => {
    setInvitationError('');
    setIsLoadingInvitations(true);

    try {
      const invitationList = await getMemberInvitations();
      setInvitations(invitationList);
    } catch (err) {
      setInvitationError(getApiErrorMessage(err));
    } finally {
      setIsLoadingInvitations(false);
    }
  }, []);

  const loadDocuments = useCallback(async (projectId) => {
    if (!projectId) {
      setDocuments([]);
      return;
    }

    setDocumentError('');
    setIsLoadingDocuments(true);

    try {
      const documentList = await getProjectDocuments(projectId);
      setDocuments(documentList);
    } catch (err) {
      setDocumentError(getApiErrorMessage(err));
    } finally {
      setIsLoadingDocuments(false);
    }
  }, []);

  const loadMessages = useCallback(async (projectId, memberUserId) => {
    if (!projectId || !memberUserId) {
      messageLoadKeyRef.current = '';
      setMessages([]);
      return;
    }

    const loadKey = `${projectId}:${memberUserId}`;
    messageLoadKeyRef.current = loadKey;
    setMessageError('');
    setMessages([]);
    setIsLoadingMessages(true);

    try {
      const messageList = await getProjectMessages(projectId, memberUserId);
      if (messageLoadKeyRef.current === loadKey) {
        setMessages(messageList);
      }
    } catch (err) {
      if (messageLoadKeyRef.current === loadKey) {
        setMessageError(getApiErrorMessage(err));
      }
    } finally {
      if (messageLoadKeyRef.current === loadKey) {
        setIsLoadingMessages(false);
      }
    }
  }, []);

  const loadActivities = useCallback(async (projectId) => {
    if (!projectId) {
      setActivities([]);
      return;
    }

    setActivityError('');
    setIsLoadingActivities(true);

    try {
      const activityList = await getProjectActivities(projectId);
      setActivities(activityList);
    } catch (err) {
      setActivityError(getApiErrorMessage(err));
    } finally {
      setIsLoadingActivities(false);
    }
  }, []);

  const loadRepositoryConnection = useCallback(async (projectId) => {
    if (!projectId) {
      setRepositoryConnection(null);
      setRepositoryBranches([]);
      setRepositoryTree([]);
      setRepositoryFile(null);
      setRepositoryBranch('');
      setSelectedRepositoryFilePath('');
      return;
    }

    setRepositoryError('');
    setIsLoadingRepository(true);
    setRepositoryFile(null);
    setSelectedRepositoryFilePath('');

    try {
      const connection = await getRepositoryConnection(projectId);
      setRepositoryConnection(connection);
      const nextBranch = connection?.selectedBranch ?? connection?.defaultBranch ?? '';
      setRepositoryBranch(nextBranch);

      if (!connection) {
        setRepositoryBranches([]);
        setRepositoryTree([]);
        setRepositoryFile(null);
        setSelectedRepositoryFilePath('');
        return;
      }

      setRepositoryBranches([]);
      setRepositoryTree([]);
    } catch (err) {
      setRepositoryError(getApiErrorMessage(err));
    } finally {
      setIsLoadingRepository(false);
    }
  }, []);

  const refreshRepositoryTree = useCallback(async (branch = repositoryBranch) => {
    if (!selectedProjectId || !repositoryConnection) {
      return;
    }

    setRepositoryError('');
    setIsLoadingRepositoryTree(true);
    setRepositoryFile(null);
    setSelectedRepositoryFilePath('');

    try {
      const [branches, tree] = await Promise.all([
        getRepositoryBranches(selectedProjectId),
        getRepositoryTree(selectedProjectId, branch),
      ]);
      setRepositoryBranches(branches);
      setRepositoryTree(tree);
    } catch (err) {
      setRepositoryError(getApiErrorMessage(err));
    } finally {
      setIsLoadingRepositoryTree(false);
    }
  }, [repositoryBranch, repositoryConnection, selectedProjectId]);

  const selectRepositoryBranch = useCallback(async (branch) => {
    setRepositoryBranch(branch);
    setRepositoryFile(null);
    setSelectedRepositoryFilePath('');
    await refreshRepositoryTree(branch);
  }, [refreshRepositoryTree]);

  const selectRepositoryFile = useCallback(async (node) => {
    if (!selectedProjectId || !node || node.type !== 'file') {
      return;
    }

    setSelectedRepositoryFilePath(node.path);
    setRepositoryError('');
    setRepositoryFile(null);
    setIsLoadingRepositoryFile(true);

    try {
      const file = await getRepositoryFile(selectedProjectId, node.path, repositoryBranch);
      setRepositoryFile(file);
    } catch (err) {
      setRepositoryError(getApiErrorMessage(err));
    } finally {
      setIsLoadingRepositoryFile(false);
    }
  }, [repositoryBranch, selectedProjectId]);

  const submitRepositoryConnection = useCallback(async (payload) => {
    if (!selectedProjectId || !canManageProject) {
      return null;
    }

    setRepositoryError('');
    setIsSavingRepository(true);
    setRepositoryFile(null);
    setSelectedRepositoryFilePath('');
    setRepositoryTree([]);
    setRepositoryBranches([]);

    try {
      const connection = await saveRepositoryConnection(selectedProjectId, payload);
      setRepositoryConnection(connection);
      const nextBranch = connection.selectedBranch ?? connection.defaultBranch ?? '';
      setRepositoryBranch(nextBranch);
      setRepositoryFile(null);
      setSelectedRepositoryFilePath('');

      try {
        const [branches, tree] = await Promise.all([
          getRepositoryBranches(selectedProjectId),
          getRepositoryTree(selectedProjectId, nextBranch),
        ]);
        setRepositoryBranches(branches);
        setRepositoryTree(tree);
      } catch (syncError) {
        setRepositoryError(getApiErrorMessage(syncError));
      }

      return connection;
    } catch (err) {
      setRepositoryError(getApiErrorMessage(err));
      return null;
    } finally {
      setIsSavingRepository(false);
    }
  }, [canManageProject, selectedProjectId]);

  useEffect(() => {
    setTasks([]);
    setTaskForm(emptyTaskForm);
    setActiveTaskColumn(null);
    setEditingTaskId(null);
    setSelectedTaskId(null);
    loadTasks(selectedProjectId);
    setMembers([]);
    setMemberForm({ email: '', invitePassword: '', role: 'EDITOR' });
    setIsInviteFormOpen(false);
    loadMembers(selectedProjectId);
    setDocuments([]);
    setDocumentForm(emptyDocumentForm);
    setEditingDocumentId(null);
    setSelectedDocumentId(null);
    setExpandedDocumentFolderIds([]);
    setIsDocumentModalOpen(false);
    setDocumentSearchQuery('');
    loadDocuments(selectedProjectId);
    setMessages([]);
    setMessageForm(emptyMessageForm);
    setSelectedMessageMemberId(null);
    setActivities([]);
    loadActivities(selectedProjectId);
    setRepositoryConnection(null);
    setRepositoryBranches([]);
    setRepositoryTree([]);
    setRepositoryFile(null);
    setRepositoryBranch('');
    setSelectedRepositoryFilePath('');
    loadRepositoryConnection(selectedProjectId);
  }, [loadActivities, loadDocuments, loadMembers, loadRepositoryConnection, loadTasks, selectedProjectId]);

  useEffect(() => {
    setMessageForm(emptyMessageForm);
    loadMessages(selectedProjectId, selectedMessageMemberId);
  }, [loadMessages, selectedMessageMemberId, selectedProjectId]);

  useEffect(() => {
    loadInvitations();
  }, [loadInvitations]);

  useEffect(() => {
    if (selectedTaskId && !selectedTask) {
      setSelectedTaskId(null);
      setEditingTaskId(null);
    }
  }, [selectedTask, selectedTaskId]);

  useEffect(() => {
    if (activeBoardView !== 'timeline' && activeBoardView !== 'list') {
      setIsFilterMenuOpen(false);
    }
  }, [activeBoardView, setIsFilterMenuOpen]);

  const markLocalTaskActions = useCallback((taskIds) => {
    const ids = Array.isArray(taskIds) ? taskIds : [taskIds];

    ids.filter(Boolean).forEach((taskId) => {
      localTaskActionIdsRef.current.add(taskId);
      window.setTimeout(() => {
        localTaskActionIdsRef.current.delete(taskId);
      }, 2500);
    });
  }, []);

  const addUnseenTask = useCallback((projectId, taskId) => {
    if (!projectId || !taskId) {
      return;
    }

    setUnseenTaskIdsByProject((current) => {
      const currentTaskIds = current[projectId] ?? [];

      if (currentTaskIds.includes(taskId)) {
        return current;
      }

      return {
        ...current,
        [projectId]: [...currentTaskIds, taskId],
      };
    });
  }, []);

  const clearUnseenTask = useCallback((taskId, projectId = selectedProjectId) => {
    setUnseenTaskIdsByProject((current) => {
      const currentTaskIds = current[projectId] ?? [];

      if (!currentTaskIds.includes(taskId)) {
        return current;
      }

      return {
        ...current,
        [projectId]: currentTaskIds.filter((id) => id !== taskId),
      };
    });
  }, [selectedProjectId]);

  const addUnseenDocument = useCallback((projectId, documentId) => {
    if (!projectId || !documentId) {
      return;
    }
    setUnseenDocumentIdsByProject((current) => {
      const documentIds = current[projectId] ?? [];
      return documentIds.includes(documentId) ? current : {
        ...current,
        [projectId]: [...documentIds, documentId],
      };
    });
    setUnreadDocumentProjectIds((current) => (
      current.includes(projectId) ? current : [...current, projectId]
    ));
  }, []);

  const clearUnseenDocument = useCallback((documentId, projectId = selectedProjectId) => {
    setUnseenDocumentIdsByProject((current) => ({
      ...current,
      [projectId]: (current[projectId] ?? []).filter((id) => id !== documentId),
    }));
  }, [selectedProjectId]);

  const clearRemovedProjectState = useCallback((projectId) => {
    setProjects((current) => current.filter((project) => project.id !== projectId));
    if (selectedProjectIdRef.current === projectId) {
      setSelectedProjectId(null);
      setTasks([]);
      setMembers([]);
      setDocuments([]);
      setMessages([]);
      setActivities([]);
      setSelectedTaskId(null);
      setSelectedDocumentId(null);
      setSelectedMessageMemberId(null);
      setExpandedDocumentFolderIds([]);
      setIsMemberModalOpen(false);
      setIsProjectDetailModalOpen(false);
    }
    setUnreadMessageIdsByConversation((current) => Object.fromEntries(
      Object.entries(current).filter(([key]) => !key.startsWith(`${projectId}:`)),
    ));
    setUnseenTaskIdsByProject((current) => {
      const next = { ...current };
      delete next[projectId];
      return next;
    });
    setUnseenDocumentIdsByProject((current) => {
      const next = { ...current };
      delete next[projectId];
      return next;
    });
    setUnreadDocumentProjectIds((current) => current.filter((id) => id !== projectId));
  }, [setSelectedProjectId]);

  const openTaskDetail = useCallback((task) => {
    setSelectedTaskId(task.id);
    clearUnseenTask(task.id, task.projectId ?? selectedProjectId);
  }, [clearUnseenTask, selectedProjectId]);

  useEffect(() => {
    selectedProjectIdRef.current = selectedProjectId;
  }, [selectedProjectId]);

  useEffect(() => {
    const subscribedProjectIds = projectSubscriptionKey
      ? projectSubscriptionKey.split(',').map((projectId) => Number(projectId)).filter(Boolean)
      : [];

    if (subscribedProjectIds.length === 0 && !user?.id) {
      setSocketStatus('idle');
      setSocketError('');
      return undefined;
    }

    setSocketStatus('connecting');
    setSocketError('');

    const client = createTaskSocketClient({
      onConnect: () => {
        setSocketStatus('connected');
        setSocketError('');
        loadProjects();
        loadInvitations();
        if (selectedProjectIdRef.current) {
          loadTasks(selectedProjectIdRef.current);
          loadDocuments(selectedProjectIdRef.current);
          loadMessages(selectedProjectIdRef.current, selectedMessageMemberIdRef.current);
          loadActivities(selectedProjectIdRef.current);
        }
        if (user?.id) {
          client.subscribe(`/topic/users/${user.id}/invitations`, () => {
            loadInvitations();
          });
          client.subscribe(`/topic/users/${user.id}/messages`, (message) => {
            try {
              const event = JSON.parse(message.body);
              const isOwnEvent = Number(event.actorUserId) === Number(user.id);
              const otherUserId = isOwnEvent ? event.recipientUserId : event.actorUserId;
              const conversationKey = `${event.projectId}:${otherUserId}`;
              const isActiveConversation = (
                event.projectId === selectedProjectIdRef.current
                && Number(otherUserId) === Number(selectedMessageMemberIdRef.current)
              );

              if (isActiveConversation) {
                setMessages((current) => applyMessageEvent(current, event));
                loadActivities(event.projectId);
              }

              if (!event.messageId || isOwnEvent) {
                return;
              }

              if (event.type === 'MESSAGE_DELETED') {
                setUnreadMessageIdsByConversation((current) => ({
                  ...current,
                  [conversationKey]: (current[conversationKey] ?? []).filter((id) => id !== event.messageId),
                }));
                return;
              }

              if (localMessageActionIdsRef.current.has(event.messageId)) {
                localMessageActionIdsRef.current.delete(event.messageId);
                return;
              }

              if (isActiveConversation && activeWorkspaceTabRef.current === 'messages') {
                return;
              }

              setUnreadMessageIdsByConversation((current) => {
                const currentMessageIds = current[conversationKey] ?? [];
                if (currentMessageIds.includes(event.messageId)) {
                  return current;
                }
                return {
                  ...current,
                  [conversationKey]: [...currentMessageIds, event.messageId],
                };
              });
            } catch {
              setSocketError('실시간 메시지를 처리하지 못했습니다.');
            }
          });
          client.subscribe(`/topic/users/${user.id}/project-memberships`, (message) => {
            try {
              const event = JSON.parse(message.body);
              const currentUserAccessRemoved = event.type === 'PROJECT_ACCESS_REMOVED'
                && Number(event.affectedUserId) === Number(user.id);
              if (currentUserAccessRemoved || event.type === 'PROJECT_DELETED') {
                memberLoadRequestIdRef.current += 1;
                clearRemovedProjectState(event.projectId);
              } else if (event.projectId === selectedProjectIdRef.current && event.member) {
                memberLoadRequestIdRef.current += 1;
                setIsLoadingMembers(false);
                setMembers((current) => upsertMember(current, event.member));
              } else if (event.projectId === selectedProjectIdRef.current && event.memberId) {
                memberLoadRequestIdRef.current += 1;
                setIsLoadingMembers(false);
                setMembers((current) => current.filter((member) => member.id !== event.memberId));
              }
              loadProjects();
              if (
                !currentUserAccessRemoved
                && event.projectId === selectedProjectIdRef.current
                && !event.memberId
              ) {
                loadMembers(event.projectId);
              }
            } catch {
              setSocketError('프로젝트 멤버 변경을 처리하지 못했습니다.');
            }
          });
        }
        subscribedProjectIds.forEach((projectId) => {
          client.subscribe(`/topic/projects/${projectId}/tasks`, (message) => {
            try {
              const event = JSON.parse(message.body);
              const isSelectedProject = event.projectId === selectedProjectIdRef.current;
              const isOwnEvent = event.actorUserId && user?.id && Number(event.actorUserId) === Number(user.id);

              if (isSelectedProject) {
                setTasks((current) => applyTaskEvent(current, event));
              }

              if (!event.taskId || isOwnEvent) {
                return;
              }

              if (localTaskActionIdsRef.current.has(event.taskId)) {
                localTaskActionIdsRef.current.delete(event.taskId);
                return;
              }

              if (event.type === 'TASK_DELETED') {
                clearUnseenTask(event.taskId, event.projectId);
                return;
              }

              addUnseenTask(event.projectId, event.taskId);
            } catch {
              setSocketError('실시간 이벤트를 처리하지 못했습니다.');
            }
          });
          client.subscribe(`/topic/projects/${projectId}/documents`, (message) => {
            try {
              const event = JSON.parse(message.body);
              const isSelectedProject = event.projectId === selectedProjectIdRef.current;
              const isOwnEvent = Number(event.actorUserId) === Number(user?.id);

              if (isSelectedProject) {
                setDocuments((current) => applyDocumentEvent(current, event));
                loadActivities(event.projectId);
              }

              if (event.type === 'DOCUMENT_DELETED') {
                clearUnseenDocument(event.documentId, event.projectId);
                return;
              }
              if (!isOwnEvent) {
                addUnseenDocument(event.projectId, event.documentId);
              }
            } catch {
              setSocketError('실시간 문서 변경을 처리하지 못했습니다.');
            }
          });
        });
      },
      onDisconnect: () => {
        setSocketStatus((current) => (current === 'idle' ? current : 'disconnected'));
      },
      onError: () => {
        setSocketStatus('disconnected');
        setSocketError('실시간 연결을 확인해주세요.');
      },
    });

    client.activate();

    return () => {
      setSocketStatus('idle');
      client.deactivate();
    };
  }, [addUnseenDocument, addUnseenTask, clearRemovedProjectState, clearUnseenDocument, clearUnseenTask, loadActivities, loadDocuments, loadInvitations, loadMembers, loadMessages, loadProjects, loadTasks, projectSubscriptionKey, user?.id]);

  const resetProjectForm = () => {
    setProjectForm({ name: '', description: '' });
    setEditingProjectId(null);
    setIsCreatingProject(false);
  };

  const handleProjectFormChange = (event) => {
    setProjectForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const resetTaskForm = () => {
    setTaskForm(emptyTaskForm);
    setTaskFormError('');
    setActiveTaskColumn(null);
    setEditingTaskId(null);
  };

  const handleTaskFormChange = (event) => {
    if (event.target.name === 'title') {
      setTaskFormError('');
    }

    setTaskForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const startCreateTask = (status) => {
    if (!canEditTasks) {
      return;
    }

    setTaskError('');
    setTaskFormError('');
    setTaskForm({
      ...emptyTaskForm,
      startDate: getTodayInputValue(),
    });
    setActiveTaskColumn(status);
    setEditingTaskId(null);
    setSelectedTaskId(null);
  };

  const startEditTask = (task) => {
    if (!canEditTasks) {
      return;
    }

    setTaskError('');
    setTaskFormError('');
    setTaskForm({
      title: task.title,
      description: task.description ?? '',
      completedDate: toDateInputValue(task.completedDate),
      dueDate: toDateInputValue(task.dueDate),
      startDate: toDateInputValue(task.startDate),
    });
    setActiveTaskColumn(null);
    setEditingTaskId(task.id);
    setSelectedTaskId(task.id);
  };

  const toggleStatusFilter = (status) => {
    dispatch(toggleStatusFilterAction(status));
  };

  const resetFilters = () => {
    dispatch(resetBoardFilters());
  };

  const selectProject = (projectId) => {
    setSelectedProjectId(projectId);
    setSelectedDocumentId(null);
    setExpandedDocumentFolderIds([]);
    setDocumentSearchQuery('');
    setIsDocumentRootMenuOpen(false);
  };

  const selectWorkspaceTab = (tabKey) => {
    const target = navItems.find((item) => item.key === tabKey);
    if (target) {
      navigate(target.path);
    }
    setIsDocumentRootMenuOpen(false);
    if (tabKey === 'documents' && selectedProjectId) {
      setUnreadDocumentProjectIds((current) => current.filter((projectId) => projectId !== selectedProjectId));
    }
  };

  const handleDocumentFormChange = (event) => {
    const { checked, name, type, value } = event.target;
    setDocumentError('');
    setDocumentForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const startCreateDocument = (type, parentId) => {
    if (!canEditTasks) {
      return;
    }

    const fallbackParentId = selectedDocument?.type === 'FOLDER'
      ? selectedDocument.id
      : selectedDocument?.parentId ?? null;
    const resolvedParentId = parentId === undefined ? fallbackParentId : parentId;
    setEditingDocumentId(null);
    setDocumentForm({
      ...emptyDocumentForm,
      parentId: resolvedParentId ?? '',
      type,
    });
    setDocumentError('');
    setIsDocumentModalOpen(true);
  };

  const startEditDocument = (document) => {
    setEditingDocumentId(document.id);
    setDocumentForm({
      content: document.content ?? '',
      parentId: document.parentId ? String(document.parentId) : '',
      pinned: document.pinned,
      sortOrder: document.sortOrder,
      taskId: document.taskId ? String(document.taskId) : '',
      title: document.title,
      type: document.type,
    });
    setDocumentError('');
    setIsDocumentModalOpen(true);
  };

  const resetDocumentForm = () => {
    setDocumentForm(emptyDocumentForm);
    setEditingDocumentId(null);
    setDocumentError('');
    setIsDocumentModalOpen(false);
  };

  const submitDocument = async (event) => {
    event.preventDefault();
    if (!selectedProjectId || !canEditTasks) {
      return;
    }

    const payload = {
      content: documentForm.type === 'FOLDER' ? null : documentForm.content.trim(),
      parentId: documentForm.parentId ? Number(documentForm.parentId) : null,
      pinned: documentForm.type === 'DOCUMENT' && documentForm.pinned,
      sortOrder: documentForm.sortOrder !== '' && documentForm.sortOrder != null ? Number(documentForm.sortOrder) : null,
      taskId: documentForm.type === 'DOCUMENT' && documentForm.taskId ? Number(documentForm.taskId) : null,
      title: documentForm.title.trim(),
      type: documentForm.type,
    };

    if (!payload.title || (payload.type === 'DOCUMENT' && !payload.content)) {
      setDocumentError(payload.type === 'FOLDER' ? '디렉토리 이름을 입력해주세요.' : '문서 제목과 내용을 입력해주세요.');
      return;
    }

    setIsSubmittingDocument(true);
    setDocumentError('');

    try {
      const savedDocument = editingDocumentId
        ? await updateProjectDocument(selectedProjectId, editingDocumentId, payload)
        : await createProjectDocument(selectedProjectId, payload);
      await loadDocuments(selectedProjectId);
      setSelectedDocumentId(savedDocument.id);
      if (savedDocument.parentId) {
        setExpandedDocumentFolderIds((current) => (
          current.includes(savedDocument.parentId) ? current : [...current, savedDocument.parentId]
        ));
      }
      resetDocumentForm();
      loadActivities(selectedProjectId);
    } catch (err) {
      setDocumentError(getApiErrorMessage(err));
    } finally {
      setIsSubmittingDocument(false);
    }
  };

  const removeDocument = async (documentId) => {
    if (!selectedProjectId || !canEditTasks) {
      return;
    }

    setDeletingDocumentId(documentId);
    setDocumentError('');

    try {
      await deleteProjectDocument(selectedProjectId, documentId);
      const deletedIds = collectDocumentTreeIds(documents, documentId);
      setDocuments((current) => current.filter((document) => !deletedIds.has(document.id)));
      if (selectedDocumentId && deletedIds.has(selectedDocumentId)) {
        setSelectedDocumentId(null);
      }
      if (editingDocumentId === documentId) {
        resetDocumentForm();
      }
      loadActivities(selectedProjectId);
    } catch (err) {
      setDocumentError(getApiErrorMessage(err));
    } finally {
      setDeletingDocumentId(null);
    }
  };

  const toggleDocumentFolder = (folderId) => {
    if (!expandedDocumentFolderIds.includes(folderId)) {
      clearUnseenDocument(folderId);
    }
    setExpandedDocumentFolderIds((current) => (
      current.includes(folderId)
        ? current.filter((id) => id !== folderId)
        : [...current, folderId]
    ));
  };

  const selectDocument = (document) => {
    if (isDocumentModalOpen) {
      resetDocumentForm();
    }
    setSelectedDocumentId(document.id);
    clearUnseenDocument(document.id);
    if (document.type === 'FOLDER' && !expandedDocumentFolderIds.includes(document.id)) {
      setExpandedDocumentFolderIds((current) => [...current, document.id]);
    }
  };

  const handleMessageFormChange = (event) => {
    setMessageError('');
    setMessageForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const selectMessageMember = (memberUserId) => {
    setSelectedMessageMemberId(memberUserId);
    storeRecentMessageMember(selectedProjectId, memberUserId);
    setMessageError('');
    setUnreadMessageIdsByConversation((current) => ({
      ...current,
      [`${selectedProjectId}:${memberUserId}`]: [],
    }));
  };

  const submitMessage = async (event) => {
    event.preventDefault();
    if (!selectedProjectId || !selectedMessageMemberId) {
      return;
    }

    const payload = {
      content: messageForm.content.trim(),
      recipientUserId: selectedMessageMemberId,
    };

    if (!payload.content) {
      setMessageError('메시지를 입력해주세요.');
      return;
    }

    setIsSendingMessage(true);
    setMessageError('');

    try {
      const message = await createProjectMessage(selectedProjectId, payload);
      localMessageActionIdsRef.current.add(message.id);
      window.setTimeout(() => {
        localMessageActionIdsRef.current.delete(message.id);
      }, 2500);
      setMessages((current) => applyMessageEvent(current, { type: 'MESSAGE_CREATED', message, messageId: message.id }));
      setMessageForm(emptyMessageForm);
      loadActivities(selectedProjectId);
    } catch (err) {
      setMessageError(getApiErrorMessage(err));
    } finally {
      setIsSendingMessage(false);
    }
  };

  const removeMessage = async (messageId) => {
    if (!selectedProjectId) {
      return;
    }

    setDeletingMessageId(messageId);
    setMessageError('');

    try {
      await deleteProjectMessage(selectedProjectId, messageId);
      localMessageActionIdsRef.current.add(messageId);
      window.setTimeout(() => {
        localMessageActionIdsRef.current.delete(messageId);
      }, 2500);
      setMessages((current) => current.filter((message) => message.id !== messageId));
      loadActivities(selectedProjectId);
    } catch (err) {
      setMessageError(getApiErrorMessage(err));
    } finally {
      setDeletingMessageId(null);
    }
  };

  const handleSubmitTask = async (event) => {
    event.preventDefault();

    if (!canEditTasks || !selectedProjectId || (!activeTaskColumn && !editingTaskId)) {
      return;
    }

    const payload = {
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      ...normalizeTaskFormDates(taskForm),
    };

    if (!payload.title) {
      setTaskFormError('카드 제목을 입력해주세요.');
      return;
    }

    if (payload.startDate && payload.dueDate && payload.startDate > payload.dueDate) {
      setTaskError('시작일은 마감일보다 늦을 수 없습니다.');
      return;
    }

    if (payload.startDate && payload.completedDate && payload.startDate > payload.completedDate) {
      setTaskError('시작일은 완료일보다 늦을 수 없습니다.');
      return;
    }

    setTaskError('');
    if (editingTaskId) {
      setUpdatingTaskId(editingTaskId);
    } else {
      setCreatingTaskStatus(activeTaskColumn);
    }

    try {
      if (editingTaskId) {
        const updatedTask = await updateTask(editingTaskId, payload);
        markLocalTaskActions(updatedTask.id);
        setTasks((current) => current.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
        setSelectedTaskId(updatedTask.id);
      } else {
        const createdTask = await createTask(selectedProjectId, {
          ...payload,
          status: activeTaskColumn,
        });
        markLocalTaskActions(createdTask.id);
        setTasks((current) => upsertTask(current, createdTask));
      }
      resetTaskForm();
    } catch (err) {
      setTaskError(getApiErrorMessage(err));
    } finally {
      setUpdatingTaskId(null);
      setCreatingTaskStatus(null);
    }
  };

  const handleMemberFormChange = (event) => {
    setMemberForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleInvitationPasswordChange = (memberId, value) => {
    setInvitationError('');
    setInvitationPasswordById((current) => ({
      ...current,
      [memberId]: value,
    }));
  };

  const handleWorkspaceScroll = (event) => {
    const scrollTop = event.currentTarget.scrollTop;
    workspaceScrollPositionsRef.current[activeWorkspaceTab] = scrollTop;
    setIsOverviewHidden(isBoardWorkspace && scrollTop > 0);
  };

  const submitMessageImage = async (file) => {
    if (!selectedProjectId || !selectedMessageMemberId || !file) {
      return false;
    }

    setIsUploadingMessageImage(true);
    setMessageError('');

    try {
      if (!MESSAGE_IMAGE_ALLOWED_TYPES.has(file.type)) {
        throw new Error('JPEG, PNG, WebP 이미지만 업로드할 수 있습니다.');
      }
      if (file.size > MESSAGE_IMAGE_MAX_SIZE_BYTES) {
        throw new Error('이미지는 3MB 이하만 업로드할 수 있습니다.');
      }
      const upload = await createProjectMessageImageUploadUrl(selectedProjectId, {
        contentType: file.type,
        fileName: file.name,
        recipientUserId: selectedMessageMemberId,
        size: file.size,
      });
      await uploadProjectMessageImage(upload.uploadUrl, file, upload.contentType);
      const message = await createProjectImageMessage(selectedProjectId, {
        contentType: upload.contentType,
        fileName: file.name,
        objectKey: upload.objectKey,
        recipientUserId: selectedMessageMemberId,
        size: file.size,
      });
      localMessageActionIdsRef.current.add(message.id);
      window.setTimeout(() => {
        localMessageActionIdsRef.current.delete(message.id);
      }, 2500);
      setMessages((current) => applyMessageEvent(current, { type: 'MESSAGE_CREATED', message, messageId: message.id }));
      return true;
    } catch (err) {
      setMessageError(err?.response
        ? getApiErrorMessage(err)
        : err instanceof Error && err.message
          ? err.message
          : '이미지 업로드에 실패했습니다.');
      return false;
    } finally {
      setIsUploadingMessageImage(false);
    }
  };

  const handleModalBackdropPointerDown = (event) => {
    modalPointerStartedOutsideRef.current = event.target === event.currentTarget;
  };

  const handleModalBackdropPointerUp = (closeAction) => (event) => {
    const endedOutside = event.target === event.currentTarget;
    if (modalPointerStartedOutsideRef.current && endedOutside) {
      closeAction();
    }
    modalPointerStartedOutsideRef.current = false;
  };

  useLayoutEffect(() => {
    const workspaceScroll = workspaceScrollRef.current;
    if (!workspaceScroll) {
      return;
    }

    const savedScrollTop = workspaceScrollPositionsRef.current[activeWorkspaceTab] ?? 0;
    workspaceScroll.scrollTop = savedScrollTop;
    setIsOverviewHidden(isBoardWorkspace && savedScrollTop > 0);
  }, [activeWorkspaceTab, isBoardWorkspace]);

  const closeTaskDetail = () => {
    if (updatingTaskId !== null || deletingTaskId !== null) {
      return;
    }

    setSelectedTaskId(null);
    resetTaskForm();
  };

  const openMemberModal = () => {
    if (!selectedProject || !canManageProject) {
      return;
    }

    setIsMemberModalOpen(true);
    setIsInviteFormOpen(true);
  };

  const closeMemberModal = () => {
    if (isInvitingMember || memberActionId !== null) {
      return;
    }

    setIsMemberModalOpen(false);
    setIsInviteFormOpen(false);
    setMemberError('');
    setMemberForm({ email: '', invitePassword: '', role: 'EDITOR' });
  };

  const closeProjectModal = () => {
    if (isSubmittingProject) {
      return;
    }

    setProjectError('');
    resetProjectForm();
  };

  const closeTaskFormModal = () => {
    if (creatingTaskStatus !== null || updatingTaskId !== null) {
      return;
    }

    resetTaskForm();
  };

  const requestDeleteTask = (task) => {
    if (!canEditTasks) {
      return;
    }

    if (selectedTaskId === task.id) {
      setSelectedTaskId(null);
    }

    if (editingTaskId === task.id) {
      resetTaskForm();
    }

    setConfirmRequest({
      description: '삭제한 카드는 복구할 수 없습니다.',
      id: task.id,
      name: task.title,
      type: 'task',
    });
  };

  const deleteTaskById = async (taskId) => {
    setTaskError('');
    setDeletingTaskId(taskId);
    markLocalTaskActions(taskId);

    try {
      await deleteTask(taskId);
      setTasks((current) => current.filter((item) => item.id !== taskId));
      clearUnseenTask(taskId);

      if (editingTaskId === taskId) {
        resetTaskForm();
      }

      if (selectedTaskId === taskId) {
        setSelectedTaskId(null);
      }
    } catch (err) {
      setTaskError(getApiErrorMessage(err));
    } finally {
      setDeletingTaskId(null);
    }
  };

  const handleDragEnd = (event) => {
    const activeTask = event.active.data.current?.task;
    const overData = event.over?.data.current;
    const nextTasks = previewTasks;

    setActiveDragTask(null);
    setPreviewTasks(null);

    if (!activeTask || !overData || !nextTasks || !selectedProjectId) {
      return;
    }

    const beforeGroups = groupTasksByStatus(tasks);
    const afterGroups = groupTasksByStatus(nextTasks);
    const afterTask = nextTasks.find((task) => task.id === activeTask.id);

    if (!afterTask) {
      return;
    }

    const beforeIndex = beforeGroups[activeTask.status].findIndex((task) => task.id === activeTask.id);
    const afterIndex = afterGroups[afterTask.status].findIndex((task) => task.id === activeTask.id);

    if (activeTask.status === afterTask.status && beforeIndex === afterIndex) {
      return;
    }

    const nextColumns = Object.fromEntries(
      columns.map((column) => [column.key, afterGroups[column.key].map((task) => task.id)]),
    );

    setTasks(nextTasks);
    setTaskError('');
    setMovingTaskId(activeTask.id);
    markLocalTaskActions(Object.values(nextColumns).flat());
    resetTaskForm();

    reorderProjectTasks(selectedProjectId, nextColumns)
      .then((reorderedTasks) => {
        setTasks(reorderedTasks);
      })
      .catch((err) => {
        setTaskError(getApiErrorMessage(err));
        loadTasks(selectedProjectId);
      })
      .finally(() => {
        setMovingTaskId(null);
      });
  };

  const startCreateProject = () => {
    setProjectError('');
    setProjectForm({ name: '', description: '' });
    setEditingProjectId(null);
    setIsCreatingProject(true);
  };

  const startEditProject = (project) => {
    if (!canManageProject) {
      return;
    }

    setProjectError('');
    setProjectForm({
      name: project.name,
      description: project.description ?? '',
    });
    setEditingProjectId(project.id);
    setIsCreatingProject(false);
  };

  const handleSubmitProject = async (event) => {
    event.preventDefault();
    const payload = {
      name: projectForm.name.trim(),
      description: projectForm.description.trim(),
    };

    if (!canManageProject && editingProjectId) {
      setProjectError('프로젝트 설정 권한이 없습니다.');
      return;
    }

    if (!payload.name) {
      setProjectError('프로젝트 이름을 입력해주세요.');
      return;
    }

    setProjectError('');
    setIsSubmittingProject(true);

    try {
      if (editingProjectId) {
        const updatedProject = await updateProject(editingProjectId, payload);
        setProjects((current) => current.map((project) => (project.id === updatedProject.id ? updatedProject : project)));
        setSelectedProjectId(updatedProject.id);
      } else {
        const createdProject = await createProject(payload);
        setProjects((current) => [createdProject, ...current]);
        setSelectedProjectId(createdProject.id);
      }
      resetProjectForm();
    } catch (err) {
      setProjectError(getApiErrorMessage(err));
    } finally {
      setIsSubmittingProject(false);
    }
  };

  const saveProjectSettings = useCallback(async (projectId, settings) => {
    const updatedProject = await updateProjectSettings(projectId, settings);
    setProjects((current) => current.map((project) => (project.id === updatedProject.id ? updatedProject : project)));
    return updatedProject;
  }, []);

  const handleDragStart = (event) => {
    setActiveDragTask(event.active.data.current?.task ?? null);
    setPreviewTasks(tasks);
  };

  const handleDragOver = (event) => {
    const activeTask = event.active.data.current?.task;
    const overData = event.over?.data.current;

    if (!activeTask || !overData) {
      return;
    }

    if (hasActiveFilters) {
      setTaskError('검색 또는 필터가 적용된 상태에서는 카드 이동을 할 수 없습니다.');
      return;
    }

    const targetStatus = overData.type === 'task' ? overData.task.status : overData.status;

    if (!targetStatus) {
      return;
    }

    setPreviewTasks((current) => {
      const sourceTasks = current ?? tasks;
      const targetTasks = groupTasksByStatus(sourceTasks)[targetStatus];
      const targetIndex = overData.type === 'task' ? targetTasks.findIndex((task) => task.id === overData.task.id) : targetTasks.length;

      if (targetIndex < 0) {
        return sourceTasks;
      }

      return buildTaskMovePreview(sourceTasks, activeTask.id, targetStatus, targetIndex);
    });
  };

  const handleDragCancel = () => {
    setActiveDragTask(null);
    setPreviewTasks(null);
  };

  const requestDeleteProject = (project) => {
    if (!canManageProject) {
      return;
    }

    setConfirmRequest({
      description: '포함된 카드도 함께 삭제됩니다.',
      id: project.id,
      name: project.name,
      type: 'project',
    });
  };

  const deleteProjectById = async (projectId) => {
    setProjectError('');
    setDeletingProjectId(projectId);

    try {
      await deleteProject(projectId);
      const nextProjects = projects.filter((item) => item.id !== projectId);
      setProjects(nextProjects);
      setSelectedProjectId((currentId) => {
        if (currentId !== projectId) {
          return currentId;
        }
        return nextProjects[0]?.id ?? null;
      });

      if (editingProjectId === projectId) {
        resetProjectForm();
      }

      setTaskError('');
      resetTaskForm();
      setSelectedTaskId(null);
    } catch (err) {
      setProjectError(getApiErrorMessage(err));
    } finally {
      setDeletingProjectId(null);
    }
  };

  const handleInviteMember = async (event) => {
    event.preventDefault();

    if (!selectedProjectId || !canManageProject) {
      return;
    }

    const payload = {
      email: memberForm.email.trim(),
      invitePassword: memberForm.invitePassword.trim(),
      role: memberForm.role,
    };

    if (!payload.email) {
      setMemberError('초대할 이메일을 입력해주세요.');
      return;
    }

    if (!payload.invitePassword) {
      setMemberError('초대 비밀번호를 입력해주세요.');
      return;
    }

    setMemberError('');
    setIsInvitingMember(true);

    try {
      const member = await inviteProjectMember(selectedProjectId, payload);
      setMembers((current) => [...current, member]);
      setMemberForm({ email: '', invitePassword: '', role: 'EDITOR' });
      setIsInviteFormOpen(false);
    } catch (err) {
      setMemberError(getApiErrorMessage(err));
    } finally {
      setIsInvitingMember(false);
    }
  };

  const handleMemberRoleChange = async (memberId, role) => {
    if (!selectedProjectId || !canManageProject) {
      return;
    }

    setMemberError('');
    setMemberActionId(memberId);

    try {
      const member = await updateProjectMemberRole(selectedProjectId, memberId, role);
      setMembers((current) => current.map((item) => (item.id === member.id ? member : item)));
    } catch (err) {
      setMemberError(getApiErrorMessage(err));
    } finally {
      setMemberActionId(null);
    }
  };

  const handleAcceptInvitation = async (invitation) => {
    const invitePassword = invitationPasswordById[invitation.id]?.trim() ?? '';

    if (!invitePassword) {
      setInvitationError('초대 비밀번호를 입력해주세요.');
      return;
    }

    setInvitationError('');
    setInvitationActionId(invitation.id);

    try {
      await acceptMemberInvitation(invitation.id, invitePassword);
      setInvitationPasswordById((current) => {
        const next = { ...current };
        delete next[invitation.id];
        return next;
      });
      await Promise.all([loadInvitations(), loadProjects()]);
      setIsInvitationMenuOpen(false);
    } catch (err) {
      setInvitationError(getApiErrorMessage(err));
    } finally {
      setInvitationActionId(null);
    }
  };

  const handleRejectInvitation = async (invitation) => {
    setInvitationError('');
    setInvitationActionId(invitation.id);

    try {
      await rejectMemberInvitation(invitation.id);
      setInvitationPasswordById((current) => {
        const next = { ...current };
        delete next[invitation.id];
        return next;
      });
      await loadInvitations();
    } catch (err) {
      setInvitationError(getApiErrorMessage(err));
    } finally {
      setInvitationActionId(null);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!selectedProjectId || !canManageProject) {
      return;
    }

    setMemberError('');
    setMemberActionId(memberId);

    try {
      await removeProjectMember(selectedProjectId, memberId);
      setMembers((current) => current.filter((member) => member.id !== memberId));
    } catch (err) {
      setMemberError(getApiErrorMessage(err));
    } finally {
      setMemberActionId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmRequest) {
      return;
    }

    const request = confirmRequest;
    setConfirmRequest(null);

    if (request.type === 'project') {
      await deleteProjectById(request.id);
      return;
    }

    await deleteTaskById(request.id);
  };

  const isProjectFormOpen = isCreatingProject || editingProjectId !== null;
  return (
    <div className="app-shell">
      <DashboardSidebar
        activeNavItem={activeNavItem}
        activeWorkspaceTab={activeWorkspaceTab}
        activities={activities}
        canEditTasks={canEditTasks}
        chatMembers={chatMembers}
        deletingDocumentId={deletingDocumentId}
        documentError={documentError}
        documentSearchQuery={documentSearchQuery}
        documentSearchResults={documentSearchResults}
        documentTree={documentTree}
        expandedDocumentFolderIds={expandedDocumentFolderIds}
        getRoleInitial={getRoleInitial}
        hasNoProjects={hasNoProjects}
        isDocumentRootMenuOpen={isDocumentRootMenuOpen}
        isLoadingDocuments={isLoadingDocuments}
        isLoadingMembers={isLoadingMembers}
        isLoadingProjects={isLoadingProjects}
        isProjectBusy={isProjectBusy}
        isLoadingRepository={isLoadingRepository}
        isLoadingRepositoryTree={isLoadingRepositoryTree}
        isSidebarCollapsed={isSidebarCollapsed}
        onCreateDocument={startCreateDocument}
        onDeleteDocument={removeDocument}
        onEditDocument={startEditDocument}
        onRootDocumentMenuToggle={setIsDocumentRootMenuOpen}
        onSelectDocument={selectDocument}
        onSelectMessageMember={selectMessageMember}
        onSelectProject={selectProject}
        onSelectRepositoryFile={selectRepositoryFile}
        onSelectWorkspaceTab={selectWorkspaceTab}
        onSidebarToggle={() => dispatch(toggleSidebarCollapsed())}
        onStartCreateProject={startCreateProject}
        onToggleDocumentFolder={toggleDocumentFolder}
        projectUnreadCounts={projectUnreadCounts}
        projects={projects}
        repositoryConnection={repositoryConnection}
        repositoryTree={repositoryTree}
        selectedRepositoryFilePath={selectedRepositoryFilePath}
        selectedDocumentId={selectedDocumentId}
        selectedMessageMemberId={selectedMessageMemberId}
        selectedProject={selectedProject}
        selectedProjectId={selectedProjectId}
        selectedProjectMessageUnreadCount={selectedProjectMessageUnreadCount}
        setDocumentSearchQuery={setDocumentSearchQuery}
        setSidebarCollapsed={setIsSidebarCollapsed}
        unreadDocumentProjectIds={unreadDocumentProjectIds}
        unreadMessageIdsByConversation={unreadMessageIdsByConversation}
        unseenDocumentIds={unseenDocumentIds}
      />
      <section className="workspace">
        <DashboardTopbar
          invitationActionId={invitationActionId}
          invitationError={invitationError}
          invitationPasswordById={invitationPasswordById}
          invitations={invitations}
          isInvitationMenuOpen={isInvitationMenuOpen}
          isLoadingInvitations={isLoadingInvitations}
          isProfileMenuOpen={isProfileMenuOpen}
          loadInvitations={loadInvitations}
          logout={logout}
          navigate={navigate}
          onAcceptInvitation={handleAcceptInvitation}
          onOpenHelp={() => setIsHelpModalOpen(true)}
          onRejectInvitation={handleRejectInvitation}
          selectedProject={selectedProject}
          setInvitationError={setInvitationError}
          setInvitationMenuOpen={setIsInvitationMenuOpen}
          setInvitationPasswordById={setInvitationPasswordById}
          setProfileMenuOpen={setIsProfileMenuOpen}
          user={user}
          workspaceTitle={workspaceTitle}
        />
        {isBoardWorkspace ? (
        <motion.header
          animate={
            isOverviewHidden
              ? { borderBottomColor: 'transparent', height: 0, minHeight: 0, opacity: 0, paddingBottom: 0, paddingTop: 0, y: -14 }
              : { borderBottomColor: 'var(--border)', height: 'auto', minHeight: 96, opacity: 1, paddingBottom: 18, paddingTop: 18, y: 0 }
          }
          aria-hidden={isOverviewHidden}
          className="workspace-header"
          data-hidden={isOverviewHidden}
          initial={false}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          <div>
            <div className="project-title-row">
              <h1>{selectedProject?.name ?? '프로젝트를 선택하세요'}</h1>
              {selectedProject ? (
                <>
                  <span className="realtime-dot-wrap">
                    <span className="realtime-dot" data-status={realtimeTone} aria-label={realtimeTooltip} />
                    <span className="realtime-tooltip">{realtimeTooltip}</span>
                  </span>
                  <span className="privacy-badge">{selectedProjectRole}</span>
                </>
              ) : null}
            </div>
            {selectedProject ? (
              <div className="workspace-header-metrics" aria-label="프로젝트 지표">
                {dashboardStats.map((stat) => (
                  <div data-tone={stat.tone} key={stat.label}>
                    <span>{stat.label}</span>
                    <strong>{stat.value}</strong>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div className="header-actions">
            {selectedProject ? (
              <>
                <button
                  className="icon-button"
                  type="button"
                  aria-label="프로젝트 자세히 보기"
                  onClick={() => setIsProjectDetailModalOpen(true)}
                >
                  <Info size={17} />
                </button>
                {canManageProject ? (
                  <>
                    <button
                      className="icon-button"
                      disabled={isProjectBusy}
                      type="button"
                      aria-label="프로젝트 수정"
                      onClick={() => startEditProject(selectedProject)}
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      className="icon-button danger-button"
                      disabled={isProjectBusy}
                      type="button"
                      aria-label="프로젝트 삭제"
                      onClick={() => requestDeleteProject(selectedProject)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </>
                ) : null}
              </>
            ) : null}
            {selectedProject && canManageProject ? (
              <button
                className="secondary-button compact-button"
                disabled={!selectedProject}
                onClick={openMemberModal}
                type="button"
              >
                <Users size={16} />
                멤버
              </button>
            ) : null}
          </div>
        </motion.header>
        ) : null}
        <div className="workspace-scroll" data-workspace-tab={activeWorkspaceTab} onScroll={handleWorkspaceScroll} ref={workspaceScrollRef}>
          <div className="main-column">
            {!selectedProject && !isLoadingProjects ? (
              <section className="board-empty-state project-empty-state">
                <FolderKanban size={22} />
                <div>
                  <h2>{hasNoProjects ? '프로젝트가 없습니다.' : '프로젝트를 선택하세요.'}</h2>
                  <p>
                    {hasNoProjects
                      ? '왼쪽 사이드바에서 프로젝트를 만들거나 프로젝트 목록을 다시 불러와주세요.'
                      : '왼쪽 프로젝트 목록에서 작업할 프로젝트를 선택하면 카드 보드가 표시됩니다.'}
                  </p>
                </div>
              </section>
            ) : null}
            <Outlet
              context={{
                activeBoardView,
                activeDragTask,
                activities,
                activityError,
                allGroupedTasks,
                boardViews,
                canEditTasks,
                canManageProject,
                columns,
                creatingTaskStatus,
                dashboardStats,
                deletingMessageId,
                deletingTaskId,
                editingTaskId,
                editingDocumentId,
                formatDate,
                formatDateTime,
                getTaskDateLabel,
                groupedTasks,
                handleDocumentFormChange,
                handleDragCancel,
                handleDragEnd,
                handleDragOver,
                handleDragStart,
                handleMessageFormChange,
                hasActiveFilters,
                hasNoFilterResults,
                isFilterMenuOpen,
                isLoadingActivities,
                isLoadingDocuments,
                isLoadingMessages,
                isLoadingTasks,
                isOverdue,
                isProjectBusy,
                isSendingMessage,
                isUploadingMessageImage,
                isDocumentModalOpen,
                isLoadingRepository,
                isLoadingRepositoryFile,
                isLoadingRepositoryTree,
                isSavingRepository,
                isSubmittingDocument,
                listDateFilter,
                listSort,
                listTasks,
                loadActivities,
                messageError,
                messageForm,
                messages,
                movingTaskId,
                openMemberModal,
                openTaskDetail,
                removeMessage,
                report,
                repositoryBranch,
                repositoryBranches,
                repositoryConnection,
                repositoryError,
                repositoryFile,
                refreshRepositoryTree,
                requestDeleteProject,
                searchQuery,
                searchResultCount,
                selectedDocument,
                selectedMessageMember,
                selectedProject,
                selectRepositoryBranch,
                selectedRepositoryFilePath,
                sensors,
                saveProjectSettings,
                setActiveBoardView,
                setIsFilterMenuOpen,
                setListDateFilter,
                setListSort,
                setSearchQuery,
                setTimelineRange,
                shouldShowSearchResultMessage,
                startCreateTask,
                startEditProject,
                submitDocument,
                submitRepositoryConnection,
                statusFilters,
                submitMessage,
                submitMessageImage,
                tasks,
                timelineData,
                timelineRange,
                toggleStatusFilter,
                unseenTaskIds,
                unseenDocumentIds,
                updatingTaskId,
                user,
                availableDocumentParents,
                documentError,
                documentForm,
                resetDocumentForm,
              }}
            />
          </div>
        </div>
      </section>
      <AnimatePresence>
        {isProjectFormOpen ? (
          <motion.div
            animate={{ opacity: 1 }}
            className="modal-backdrop"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onPointerDown={handleModalBackdropPointerDown}
            onPointerUp={handleModalBackdropPointerUp(closeProjectModal)}
            role="presentation"
          >
            <motion.section
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="app-modal project-modal"
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              <div className="side-card-header">
                <div>
                  <p className="eyebrow">Project</p>
                  <h2 id="project-modal-title">{editingProjectId ? '프로젝트 수정' : '새 프로젝트'}</h2>
                </div>
                <button className="icon-button mini-icon-button" onClick={closeProjectModal} type="button" aria-label="닫기">
                  <X size={15} />
                </button>
              </div>
              <form className="project-form modal-form" onSubmit={handleSubmitProject}>
                <label>
                  프로젝트 이름
                  <input
                    autoFocus
                    maxLength={100}
                    name="name"
                    onChange={handleProjectFormChange}
                    required
                    type="text"
                    value={projectForm.name}
                  />
                </label>
                <label>
                  설명
                  <textarea
                    maxLength={500}
                    name="description"
                    onChange={handleProjectFormChange}
                    rows={3}
                    value={projectForm.description}
                  />
                </label>
                <div className="form-actions">
                  <button className="primary-button compact-button" disabled={isSubmittingProject} type="submit">
                    <Check size={16} />
                    {isSubmittingProject ? (editingProjectId ? '저장 중' : '생성 중') : editingProjectId ? '저장' : '생성'}
                  </button>
                  <button className="secondary-button compact-button" disabled={isSubmittingProject} onClick={closeProjectModal} type="button">
                    <X size={16} />
                    취소
                  </button>
                </div>
              </form>
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <AnimatePresence>
        {activeTaskColumn ? (
          <motion.div
            animate={{ opacity: 1 }}
            className="modal-backdrop"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onPointerDown={handleModalBackdropPointerDown}
            onPointerUp={handleModalBackdropPointerUp(closeTaskFormModal)}
            role="presentation"
          >
            <motion.section
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="app-modal task-create-modal"
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="task-create-title"
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              <div className="side-card-header">
                <div>
                  <p className="eyebrow">{activeTaskColumn}</p>
                  <h2 id="task-create-title">카드 추가</h2>
                </div>
                <button className="icon-button mini-icon-button" onClick={closeTaskFormModal} type="button" aria-label="닫기">
                  <X size={15} />
                </button>
              </div>
              <form className="task-form detail-task-form" onSubmit={handleSubmitTask}>
                <label className="field-with-message">
                  카드 제목
                  <input
                    autoFocus
                    maxLength={120}
                    name="title"
                    onChange={handleTaskFormChange}
                    required
                    type="text"
                    value={taskForm.title}
                  />
                  {taskFormError ? <span className="field-overflow-message" role="alert">{taskFormError}</span> : null}
                </label>
                <label>
                  설명
                  <textarea
                    maxLength={1000}
                    name="description"
                    onChange={handleTaskFormChange}
                    rows={5}
                    value={taskForm.description}
                  />
                </label>
                <div className="date-field-grid">
                  <label>
                    시작일
                    <input name="startDate" onChange={handleTaskFormChange} type="date" value={taskForm.startDate} />
                  </label>
                  <label>
                    마감일
                    <input name="dueDate" onChange={handleTaskFormChange} type="date" value={taskForm.dueDate} />
                  </label>
                </div>
                <div className="form-actions">
                  <button className="primary-button compact-button" disabled={!canEditTasks || creatingTaskStatus === activeTaskColumn} type="submit">
                    <Check size={16} />
                    {creatingTaskStatus === activeTaskColumn ? '추가 중' : '추가'}
                  </button>
                  <button className="secondary-button compact-button" disabled={creatingTaskStatus === activeTaskColumn} onClick={closeTaskFormModal} type="button">
                    <X size={16} />
                    취소
                  </button>
                </div>
              </form>
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <ProjectDetailModal
        isOpen={isProjectDetailModalOpen}
        onBackdropPointerDown={handleModalBackdropPointerDown}
        onBackdropPointerUp={handleModalBackdropPointerUp}
        onClose={() => setIsProjectDetailModalOpen(false)}
        selectedProject={selectedProject}
        selectedProjectRole={selectedProjectRole}
      />
      <HelpModal
        helpContent={helpContent}
        isOpen={isHelpModalOpen}
        onBackdropPointerDown={handleModalBackdropPointerDown}
        onBackdropPointerUp={handleModalBackdropPointerUp}
        onClose={() => setIsHelpModalOpen(false)}
      />
      <AnimatePresence>
        {selectedTask ? (
          <motion.div
            animate={{ opacity: 1 }}
            className="modal-backdrop"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onPointerDown={handleModalBackdropPointerDown}
            onPointerUp={handleModalBackdropPointerUp(closeTaskDetail)}
            role="presentation"
          >
            <motion.section
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="app-modal task-detail-modal"
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="task-detail-title"
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              <div className="side-card-header">
                <div>
                  <p className="eyebrow">Card Detail</p>
                  <h2 id="task-detail-title">{editingTaskId === selectedTask.id ? '카드 수정' : '카드 상세'}</h2>
                </div>
                <button className="icon-button mini-icon-button" onClick={closeTaskDetail} type="button" aria-label="닫기">
                  <X size={15} />
                </button>
              </div>
              {editingTaskId === selectedTask.id ? (
                <form className="task-form detail-task-form" onSubmit={handleSubmitTask}>
                  <label className="field-with-message">
                    카드 제목
                    <input
                      autoFocus
                      maxLength={120}
                      name="title"
                      onChange={handleTaskFormChange}
                      required
                      type="text"
                      value={taskForm.title}
                    />
                    {taskFormError ? <span className="field-overflow-message" role="alert">{taskFormError}</span> : null}
                  </label>
                  <label>
                    설명
                    <textarea
                      maxLength={1000}
                      name="description"
                      onChange={handleTaskFormChange}
                      rows={5}
                      value={taskForm.description}
                    />
                  </label>
                  <div className="date-field-grid">
                    <label>
                      시작일
                      <input name="startDate" onChange={handleTaskFormChange} type="date" value={taskForm.startDate} />
                    </label>
                    <label>
                      마감일
                      <input name="dueDate" onChange={handleTaskFormChange} type="date" value={taskForm.dueDate} />
                    </label>
                    <label>
                      완료일
                      <input name="completedDate" onChange={handleTaskFormChange} type="date" value={taskForm.completedDate} />
                    </label>
                  </div>
                  <div className="form-actions">
                    <button className="primary-button compact-button" disabled={!canEditTasks || updatingTaskId === selectedTask.id} type="submit">
                      <Check size={16} />
                      {updatingTaskId === selectedTask.id ? '저장 중' : '저장'}
                    </button>
                    <button className="secondary-button compact-button" disabled={updatingTaskId === selectedTask.id} onClick={resetTaskForm} type="button">
                      <X size={16} />
                      취소
                    </button>
                  </div>
                </form>
              ) : (
                <div className="task-detail">
                  <div className="task-detail-title">
                    <span data-status={selectedTask.status}>{selectedTask.status}</span>
                    <h3>{selectedTask.title}</h3>
                  </div>
                  <p>{selectedTask.description || '설명이 없습니다.'}</p>
                  <dl>
                    <div>
                      <dt>수정일</dt>
                      <dd>{formatDateTime(selectedTask.updatedAt ?? selectedTask.createdAt)}</dd>
                    </div>
                    <div>
                      <dt>시작일</dt>
                      <dd>{formatDate(selectedTask.startDate)}</dd>
                    </div>
                    <div>
                      <dt>마감일</dt>
                      <dd>{formatDate(selectedTask.dueDate)}</dd>
                    </div>
                    <div>
                      <dt>완료일</dt>
                      <dd>{formatDate(selectedTask.completedDate)}</dd>
                    </div>
                  </dl>
                  <div className="form-actions">
                    <button
                      className="secondary-button compact-button"
                      disabled={!canEditTasks || updatingTaskId === selectedTask.id || deletingTaskId === selectedTask.id || movingTaskId === selectedTask.id}
                      onClick={() => startEditTask(selectedTask)}
                      type="button"
                    >
                      <Pencil size={16} />
                      편집
                    </button>
                    <button
                      className="secondary-button compact-button danger-text-button"
                      disabled={!canEditTasks || updatingTaskId === selectedTask.id || deletingTaskId === selectedTask.id || movingTaskId === selectedTask.id}
                      onClick={() => requestDeleteTask(selectedTask)}
                      type="button"
                    >
                      <Trash2 size={16} />
                      {deletingTaskId === selectedTask.id ? '삭제 중' : '삭제'}
                    </button>
                  </div>
                </div>
              )}
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <AnimatePresence>
        {isMemberModalOpen ? (
          <motion.div
            animate={{ opacity: 1 }}
            className="modal-backdrop"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onPointerDown={handleModalBackdropPointerDown}
            onPointerUp={handleModalBackdropPointerUp(closeMemberModal)}
            role="presentation"
          >
            <motion.section
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="app-modal member-modal"
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="member-modal-title"
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              <div className="side-card-header">
                <div>
                  <p className="eyebrow">Members</p>
                  <h2 id="member-modal-title">멤버 관리</h2>
                </div>
                <button className="icon-button mini-icon-button" onClick={closeMemberModal} type="button" aria-label="닫기">
                  <X size={15} />
                </button>
              </div>
              <div className="member-modal-layout">
                <section className="member-invite-pane">
                  <div className="member-pane-header">
                    <div>
                      <p className="eyebrow">Invitation</p>
                      <h3>멤버 초대</h3>
                    </div>
                  </div>
                  {canManageProject && !isInviteFormOpen ? (
                    <button className="secondary-button compact-button" onClick={() => setIsInviteFormOpen(true)} type="button">
                      <Plus size={16} />
                      멤버 추가
                    </button>
                  ) : null}
                  {canManageProject && isInviteFormOpen ? (
                    <form className="member-form" onSubmit={handleInviteMember}>
                      <label>
                        이메일
                        <input
                          autoFocus
                          name="email"
                          onChange={handleMemberFormChange}
                          placeholder="member@example.com"
                          required
                          type="email"
                          value={memberForm.email}
                        />
                      </label>
                      <label>
                        권한
                        <select name="role" onChange={handleMemberFormChange} value={memberForm.role}>
                          <option value="EDITOR">EDITOR</option>
                          <option value="VIEWER">VIEWER</option>
                        </select>
                      </label>
                      <label>
                        일회성 비밀번호
                        <input
                          name="invitePassword"
                          onChange={handleMemberFormChange}
                          placeholder="초대 수락 시 입력할 비밀번호"
                          required
                          type="password"
                          value={memberForm.invitePassword}
                        />
                      </label>
                      <div className="form-actions">
                        <button className="primary-button compact-button" disabled={isInvitingMember} type="submit">
                          <Check size={16} />
                          {isInvitingMember ? '초대 중' : '초대'}
                        </button>
                        <button
                          className="secondary-button compact-button"
                          disabled={isInvitingMember}
                          onClick={() => setIsInviteFormOpen(false)}
                          type="button"
                        >
                          <X size={16} />
                          취소
                        </button>
                      </div>
                    </form>
                  ) : null}
                  {!canManageProject ? <p className="side-note">멤버 관리는 OWNER만 수행할 수 있습니다.</p> : null}
                  {memberError ? (
                    <div className="inline-error-panel">
                      <p>{memberError}</p>
                      <button className="ghost-button" disabled={isLoadingMembers} onClick={() => loadMembers(selectedProjectId)} type="button">
                        <RefreshCw size={15} />
                        다시 불러오기
                      </button>
                    </div>
                  ) : null}
                </section>
                <section className="member-list-pane">
                  <div className="member-pane-header">
                    <div>
                      <p className="eyebrow">Current Members</p>
                      <h3>현재 멤버</h3>
                    </div>
                    <strong>{members.filter((member) => member.status === 'APPROVED').length}</strong>
                  </div>
                  {isLoadingMembers ? <div className="side-empty">멤버를 불러오는 중입니다.</div> : null}
                  {!isLoadingMembers && members.length === 0 ? <div className="side-empty">아직 표시할 멤버가 없습니다.</div> : null}
                  {!isLoadingMembers && members.length > 0 ? (
                    <div className="member-list">
                  {members.map((member) => (
                    <div className="member-item" key={member.id}>
                      <div>
                        <strong>{member.nickname}</strong>
                        <small>{member.email}</small>
                        {member.status !== 'APPROVED' ? <small>{member.status === 'PENDING' ? '초대 대기 중' : '초대 거절됨'}</small> : null}
                      </div>
                      {member.role === 'OWNER' ? (
                        <span className="role-badge">OWNER</span>
                      ) : canManageProject ? (
                        <div className="member-actions">
                          <select
                            aria-label={`${member.nickname} 권한`}
                            disabled={memberActionId === member.id}
                            onChange={(event) => handleMemberRoleChange(member.id, event.target.value)}
                            value={member.role}
                          >
                            <option value="EDITOR">EDITOR</option>
                            <option value="VIEWER">VIEWER</option>
                          </select>
                          <button
                            className="icon-button mini-icon-button danger-button"
                            disabled={memberActionId === member.id}
                            onClick={() => handleRemoveMember(member.id)}
                            type="button"
                            aria-label="멤버 제거"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ) : (
                        <span className="role-badge">{member.role}</span>
                      )}
                    </div>
                  ))}
                    </div>
                  ) : null}
                </section>
              </div>
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <ConfirmDeleteDialog
        confirmRequest={confirmRequest}
        isDeletingProject={isDeletingProject}
        isDeletingTask={isDeletingTask}
        onBackdropPointerDown={handleModalBackdropPointerDown}
        onBackdropPointerUp={handleModalBackdropPointerUp}
        onClose={() => setConfirmRequest(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
