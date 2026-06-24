import { ChevronRight, FileText, Folder, FolderKanban, FolderOpen, MoreVertical, Pencil, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { expandedSidebarWidth, hasUnseenDocument, navItems } from '../../dashboardUtils';

function FloatingSidebarMenu({ anchorRef, ariaLabel, children, onClose }) {
  const menuRef = useRef(null);
  const [position, setPosition] = useState(null);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) {
      return undefined;
    }

    const updatePosition = () => {
      const rect = anchor.getBoundingClientRect();
      setPosition({
        right: Math.max(8, window.innerWidth - rect.right),
        top: rect.bottom + 6,
      });
    };
    const handlePointerDown = (event) => {
      if (!anchor.contains(event.target) && !menuRef.current?.contains(event.target)) {
        onClose();
      }
    };

    updatePosition();
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', onClose);
    window.addEventListener('scroll', onClose, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', onClose);
      window.removeEventListener('scroll', onClose, true);
    };
  }, [anchorRef, onClose]);

  if (!position) {
    return null;
  }

  return createPortal(
    <div
      className="sidebar-overflow-menu floating-sidebar-menu"
      ref={menuRef}
      role="menu"
      aria-label={ariaLabel}
      style={position}
    >
      {children}
    </div>,
    document.body,
  );
}

function SidebarSectionHeader({ label, menuLabel, menuOpen, onMenuToggle, children }) {
  const menuButtonRef = useRef(null);

  return (
    <div className="sidebar-section-title">
      <span>{label}</span>
      {children ? (
        <div className="sidebar-action-menu">
          <button
            className="tiny-action-button"
            onClick={() => onMenuToggle(!menuOpen)}
            ref={menuButtonRef}
            type="button"
            aria-label={menuLabel}
            aria-expanded={menuOpen}
          >
            <MoreVertical size={15} />
          </button>
          {menuOpen ? (
            <FloatingSidebarMenu anchorRef={menuButtonRef} ariaLabel={menuLabel} onClose={() => onMenuToggle(false)}>
              {children}
            </FloatingSidebarMenu>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function WorkspaceSidebarHeader({ item }) {
  const Icon = item.icon;

  return (
    <div className="sidebar-header workspace-sidebar-header">
      <div className="brand-mark"><Icon size={17} /></div>
      <div>
        <p className="eyebrow">{item.eyebrow}</p>
        <strong>{item.title}</strong>
      </div>
    </div>
  );
}

function DocumentTreeItem({
  canEdit,
  deletingDocumentId,
  expandedFolderIds,
  level = 0,
  node,
  onCreateChild,
  onDelete,
  onEdit,
  onSelect,
  onToggle,
  selectedDocumentId,
  unseenDocumentIds,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const { children, document } = node;
  const isFolder = document.type === 'FOLDER';
  const isExpanded = isFolder && expandedFolderIds.includes(document.id);
  const hasUnread = unseenDocumentIds.includes(document.id)
    || (isFolder && !isExpanded && children.some((child) => hasUnseenDocument(child, unseenDocumentIds)));
  const Icon = isFolder ? (isExpanded ? FolderOpen : Folder) : FileText;

  return (
    <div className="document-tree-node">
      <div className="document-tree-row" data-active={selectedDocumentId === document.id} style={{ '--tree-level': level }}>
        {isFolder ? (
          <button className="document-tree-toggle" onClick={() => onToggle(document.id)} type="button" aria-label={`${document.title} ${isExpanded ? '접기' : '펼치기'}`}>
            <ChevronRight size={14} data-expanded={isExpanded} />
          </button>
        ) : (
          <span className="document-tree-spacer" />
        )}
        <button className="document-tree-select" onClick={() => onSelect(document)} type="button">
          <Icon size={15} />
          <span>{document.title}</span>
          {hasUnread ? <i className="document-unread-dot" aria-label="새 문서 변경" /> : null}
        </button>
        {canEdit ? (
          <div className="document-tree-menu">
            <button
              className="document-tree-menu-button"
              onClick={() => setIsMenuOpen((current) => !current)}
              ref={menuButtonRef}
              type="button"
              aria-label={`${document.title} 메뉴`}
              aria-expanded={isMenuOpen}
            >
              <MoreVertical size={14} />
            </button>
            {isMenuOpen ? (
              <FloatingSidebarMenu
                anchorRef={menuButtonRef}
                ariaLabel={`${document.title} 작업`}
                onClose={() => setIsMenuOpen(false)}
              >
                {isFolder ? (
                  <>
                    <button onClick={() => { setIsMenuOpen(false); onCreateChild('FOLDER', document.id); }} type="button" role="menuitem">
                      <Folder size={14} />
                      하위 디렉토리 생성
                    </button>
                    <button onClick={() => { setIsMenuOpen(false); onCreateChild('DOCUMENT', document.id); }} type="button" role="menuitem">
                      <FileText size={14} />
                      하위 문서 생성
                    </button>
                  </>
                ) : null}
                <button onClick={() => { setIsMenuOpen(false); onEdit(document); }} type="button" role="menuitem">
                  <Pencil size={14} />
                  수정
                </button>
                <button
                  className="danger-menu-item"
                  disabled={deletingDocumentId === document.id}
                  onClick={() => { setIsMenuOpen(false); onDelete(document.id); }}
                  type="button"
                  role="menuitem"
                >
                  <Trash2 size={14} />
                  {deletingDocumentId === document.id ? '삭제 중' : '삭제'}
                </button>
              </FloatingSidebarMenu>
            ) : null}
          </div>
        ) : null}
      </div>
      {isFolder && isExpanded && children.length > 0 ? (
        <div className="document-tree-children">
          {children.map((child) => (
            <DocumentTreeItem
              canEdit={canEdit}
              deletingDocumentId={deletingDocumentId}
              expandedFolderIds={expandedFolderIds}
              key={child.document.id}
              level={level + 1}
              node={child}
              onCreateChild={onCreateChild}
              onDelete={onDelete}
              onEdit={onEdit}
              onSelect={onSelect}
              onToggle={onToggle}
              selectedDocumentId={selectedDocumentId}
              unseenDocumentIds={unseenDocumentIds}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function RepositoryTreeItem({ level = 0, node, onSelect, selectedPath }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isDirectory = node.type === 'dir';
  const Icon = isDirectory ? (isExpanded ? FolderOpen : Folder) : FileText;
  const handleSelect = () => {
    if (isDirectory) {
      setIsExpanded((current) => !current);
      return;
    }

    onSelect(node);
  };

  return (
    <div className="document-tree-node">
      <div className="document-tree-row" data-active={!isDirectory && selectedPath === node.path} style={{ '--tree-level': level }}>
        {isDirectory ? (
          <button className="document-tree-toggle" onClick={() => setIsExpanded((current) => !current)} type="button" aria-label={`${node.name} ${isExpanded ? '접기' : '펼치기'}`}>
            <ChevronRight size={14} data-expanded={isExpanded} />
          </button>
        ) : (
          <span className="document-tree-spacer" />
        )}
        <button
          className="document-tree-select"
          onClick={handleSelect}
          type="button"
        >
          <Icon size={15} />
          <span>{node.name}</span>
        </button>
      </div>
      {isDirectory && isExpanded && node.children?.length > 0 ? (
        <div className="document-tree-children">
          {node.children.map((child) => (
            <RepositoryTreeItem
              key={child.path}
              level={level + 1}
              node={child}
              onSelect={onSelect}
              selectedPath={selectedPath}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function DashboardSidebar({
  activeNavItem,
  activeWorkspaceTab,
  activities,
  canEditTasks,
  chatMembers,
  deletingDocumentId,
  documentError,
  documentSearchQuery,
  documentSearchResults,
  documentTree,
  expandedDocumentFolderIds,
  getRoleInitial,
  hasNoProjects,
  isDocumentRootMenuOpen,
  isLoadingDocuments,
  isLoadingMembers,
  isLoadingProjects,
  isLoadingRepository,
  isLoadingRepositoryTree,
  isProjectBusy,
  isSidebarCollapsed,
  onCreateDocument,
  onDeleteDocument,
  onEditDocument,
  onRootDocumentMenuToggle,
  onSelectDocument,
  onSelectMessageMember,
  onSelectProject,
  onSelectRepositoryFile,
  onSelectWorkspaceTab,
  onSidebarToggle,
  onStartCreateProject,
  onToggleDocumentFolder,
  projectUnreadCounts,
  projects,
  repositoryConnection,
  repositoryTree,
  selectedRepositoryFilePath,
  selectedDocumentId,
  selectedMessageMemberId,
  selectedProject,
  selectedProjectId,
  selectedProjectMessageUnreadCount,
  setDocumentSearchQuery,
  setSidebarCollapsed,
  unreadDocumentProjectIds,
  unreadMessageIdsByConversation,
  unseenDocumentIds,
}) {
  const sidebarWidth = expandedSidebarWidth;

  return (
    <>
      <nav className="icon-rail" aria-label="주요 메뉴">
        <div className="rail-brand">T</div>
        <div className="rail-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const unreadMessages = item.key === 'messages' ? selectedProjectMessageUnreadCount : 0;
            const hasUnreadDocuments = item.key === 'documents' && unreadDocumentProjectIds.includes(selectedProjectId);

            return (
              <button
                className="rail-button"
                data-active={activeWorkspaceTab === item.key}
                key={item.label}
                onClick={() => {
                  if (activeWorkspaceTab === item.key) {
                    onSidebarToggle();
                    return;
                  }
                  setSidebarCollapsed(false);
                  onSelectWorkspaceTab(item.key);
                }}
                type="button"
                aria-label={`${item.label} 사이드바 ${activeWorkspaceTab === item.key && isSidebarCollapsed ? '열기' : '닫기'}`}
                aria-expanded={activeWorkspaceTab === item.key ? !isSidebarCollapsed : undefined}
              >
                <Icon size={18} />
                {unreadMessages ? <span className="rail-badge">{unreadMessages}</span> : null}
                {hasUnreadDocuments ? <span className="rail-notification-dot" aria-label="새 문서 변경" /> : null}
              </button>
            );
          })}
        </div>
      </nav>
      <motion.aside
        animate={{ width: isSidebarCollapsed ? 0 : sidebarWidth, opacity: isSidebarCollapsed ? 0 : 1 }}
        className="sidebar"
        initial={false}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        aria-hidden={isSidebarCollapsed}
        data-workspace-tab={activeWorkspaceTab}
      >
        <AnimatePresence initial={false}>
          {!isSidebarCollapsed ? (
            <motion.div
              className="sidebar-content"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              <WorkspaceSidebarHeader item={activeNavItem} />
              {activeWorkspaceTab === 'documents' ? (
                <>
                  <div className="document-sidebar-toolbar">
                    <label className="document-sidebar-search">
                      <Search size={14} />
                      <input
                        aria-label="문서 트리 검색"
                        onChange={(event) => setDocumentSearchQuery(event.target.value)}
                        placeholder="문서 검색"
                        type="text"
                        value={documentSearchQuery}
                      />
                      {documentSearchQuery ? (
                        <button
                          className="document-search-clear"
                          onClick={() => setDocumentSearchQuery('')}
                          type="button"
                          aria-label="문서 검색어 지우기"
                        >
                          <X size={14} />
                        </button>
                      ) : null}
                    </label>
                  </div>
                  {documentError ? <p className="feature-error sidebar-feature-error">{documentError}</p> : null}
                  <SidebarSectionHeader
                    label="Project tree"
                    menuLabel="프로젝트 트리 메뉴"
                    menuOpen={isDocumentRootMenuOpen}
                    onMenuToggle={onRootDocumentMenuToggle}
                  >
                    {canEditTasks ? (
                      <>
                        <button
                          onClick={() => {
                            onRootDocumentMenuToggle(false);
                            onCreateDocument('FOLDER', null);
                          }}
                          role="menuitem"
                          type="button"
                        >
                          <Folder size={14} />
                          루트 디렉토리 생성
                        </button>
                        <button
                          onClick={() => {
                            onRootDocumentMenuToggle(false);
                            onCreateDocument('DOCUMENT', null);
                          }}
                          role="menuitem"
                          type="button"
                        >
                          <FileText size={14} />
                          루트 문서 생성
                        </button>
                      </>
                    ) : null}
                  </SidebarSectionHeader>
                  <div className="document-tree" aria-label={documentSearchQuery.trim() ? '문서 검색 결과' : '프로젝트 문서 트리'}>
                    {isLoadingDocuments ? <div className="empty-panel">문서를 불러오는 중입니다.</div> : null}
                    {!isLoadingDocuments && !selectedProject ? <div className="empty-panel">프로젝트를 선택해주세요.</div> : null}
                    {!isLoadingDocuments && selectedProject && documentSearchQuery.trim() && documentSearchResults.length === 0 ? (
                      <div className="empty-panel"><p>검색 결과가 없습니다.</p></div>
                    ) : null}
                    {!isLoadingDocuments && selectedProject && !documentSearchQuery.trim() && documentTree.length === 0 ? (
                      <div className="empty-panel">
                        <p>아직 디렉토리나 문서가 없습니다.</p>
                      </div>
                    ) : null}
                    {documentSearchQuery.trim() ? (
                      <div className="document-search-results">
                        {documentSearchResults.map((document) => (
                          <button
                            className="document-search-result"
                            data-active={selectedDocumentId === document.id}
                            key={document.id}
                            onClick={() => onSelectDocument(document)}
                            type="button"
                          >
                            <FileText size={15} />
                            <span>
                              <strong>{document.title}</strong>
                              <small>{document.content || '내용 없음'}</small>
                            </span>
                            {unseenDocumentIds.includes(document.id) ? <i className="document-unread-dot" aria-label="새 문서 변경" /> : null}
                          </button>
                        ))}
                      </div>
                    ) : (
                      documentTree.map((node) => (
                        <DocumentTreeItem
                          canEdit={canEditTasks}
                          deletingDocumentId={deletingDocumentId}
                          expandedFolderIds={expandedDocumentFolderIds}
                          key={node.document.id}
                          node={node}
                          onCreateChild={onCreateDocument}
                          onDelete={onDeleteDocument}
                          onEdit={onEditDocument}
                          onSelect={onSelectDocument}
                          onToggle={onToggleDocumentFolder}
                          selectedDocumentId={selectedDocumentId}
                          unseenDocumentIds={unseenDocumentIds}
                        />
                      ))
                    )}
                  </div>
                </>
              ) : activeWorkspaceTab === 'messages' ? (
                <>
                  <div className="sidebar-section-title">
                    <span>Project members</span>
                  </div>
                  <div className="message-member-list" aria-label="대화 가능한 프로젝트 멤버">
                    {isLoadingMembers ? <div className="empty-panel">멤버를 불러오는 중입니다.</div> : null}
                    {!isLoadingMembers && !selectedProject ? <div className="empty-panel">프로젝트를 선택해주세요.</div> : null}
                    {!isLoadingMembers && selectedProject && chatMembers.length === 0 ? (
                      <div className="empty-panel">대화할 수 있는 승인 멤버가 없습니다.</div>
                    ) : null}
                    {chatMembers.map((member) => {
                      const unreadCount = unreadMessageIdsByConversation[`${selectedProjectId}:${member.userId}`]?.length ?? 0;
                      return (
                        <button
                          className="message-member-item"
                          data-active={member.userId === selectedMessageMemberId}
                          key={member.id}
                          onClick={() => onSelectMessageMember(member.userId)}
                          type="button"
                        >
                          <span className="message-member-avatar">
                            {(member.nickname || member.email || 'U').slice(0, 1).toUpperCase()}
                          </span>
                          <span className="message-member-copy">
                            <strong>{member.nickname}</strong>
                            <small>{member.email}</small>
                          </span>
                          {unreadCount ? <span className="project-unread-badge">{unreadCount}</span> : null}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : activeWorkspaceTab === 'versionControl' ? (
                <>
                  <div className="sidebar-section-title">
                    <span>Repository files</span>
                  </div>
                  <div className="sidebar-context-card">
                    {repositoryConnection ? (
                      <>
                        <strong>{repositoryConnection.repositoryOwner}/{repositoryConnection.repositoryName}</strong>
                        <p>{repositoryConnection.selectedBranch || repositoryConnection.defaultBranch} 브랜치 기준 파일 트리입니다.</p>
                      </>
                    ) : (
                      <p>저장소를 연결하면 파일 트리가 표시됩니다.</p>
                    )}
                  </div>
                  <div className="document-tree" aria-label="GitHub 저장소 파일 트리">
                    {isLoadingRepository || isLoadingRepositoryTree ? (
                      <div className="empty-panel">
                        <RefreshCw size={15} />
                        저장소 파일을 불러오는 중입니다.
                      </div>
                    ) : null}
                    {!isLoadingRepository && !repositoryConnection ? (
                      <div className="empty-panel">아직 연결된 저장소가 없습니다.</div>
                    ) : null}
                    {!isLoadingRepository && repositoryConnection && repositoryTree.length === 0 ? (
                      <div className="empty-panel">새로고침 버튼으로 저장소 파일을 동기화하세요.</div>
                    ) : null}
                    {!isLoadingRepository && repositoryTree.map((node) => (
                      <RepositoryTreeItem
                        key={node.path}
                        node={node}
                        onSelect={onSelectRepositoryFile}
                        selectedPath={selectedRepositoryFilePath}
                      />
                    ))}
                  </div>
                </>
              ) : activeWorkspaceTab === 'board' ? (
                <>
                  <div className="workspace-switcher">
                    <span>개인 작업공간</span>
                    <small>{projects.length} projects</small>
                  </div>
                  <div className="sidebar-section-title">
                    <span>Projects</span>
                    <button className="tiny-action-button" disabled={isProjectBusy} onClick={onStartCreateProject} type="button" aria-label="프로젝트 추가">
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="project-list" aria-label="프로젝트 목록">
                    {isLoadingProjects ? <div className="empty-panel">프로젝트를 불러오는 중입니다.</div> : null}
                    {hasNoProjects ? (
                      <div className="empty-panel action-empty-panel">
                        <p>첫 프로젝트를 만들고 업무 보드를 시작하세요.</p>
                        <button className="ghost-button" onClick={onStartCreateProject} type="button">
                          <Plus size={15} />
                          프로젝트 만들기
                        </button>
                      </div>
                    ) : null}
                    {projects.map((project) => (
                      <button
                        className="project-item"
                        data-active={project.id === selectedProjectId}
                        key={project.id}
                        onClick={() => onSelectProject(project.id)}
                        type="button"
                      >
                        <FolderKanban size={16} />
                        <span className="project-item-main">
                          <strong>{project.name}</strong>
                        </span>
                        <span className="project-item-badges">
                          {projectUnreadCounts[project.id] ? <span className="project-unread-badge">{projectUnreadCounts[project.id]}</span> : null}
                          <span className="project-role-badge" title={project.currentUserRole}>{getRoleInitial(project.currentUserRole)}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="sidebar-section-title">
                    <span>Current project</span>
                  </div>
                  <div className="sidebar-context-card">
                    {selectedProject ? (
                      <>
                        <strong>{selectedProject.name}</strong>
                        <p>
                          {activeWorkspaceTab === 'messages' ? '선택한 프로젝트의 메시지를 확인하고 작성합니다.' : null}
                          {activeWorkspaceTab === 'versionControl' ? '선택한 프로젝트의 저장소와 배포 연결을 관리합니다.' : null}
                          {activeWorkspaceTab === 'activities' ? `${activities.length}개의 최근 활동을 불러왔습니다.` : null}
                          {activeWorkspaceTab === 'settings' ? '선택한 프로젝트의 정보와 멤버 권한을 관리합니다.' : null}
                        </p>
                      </>
                    ) : (
                      <p>프로젝트를 선택해주세요.</p>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.aside>
    </>
  );
}
