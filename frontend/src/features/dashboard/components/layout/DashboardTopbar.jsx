import { Bell, CircleHelp, LogOut, Settings } from 'lucide-react';

export function DashboardTopbar({
  invitationActionId,
  invitationError,
  invitationPasswordById,
  invitations,
  isInvitationMenuOpen,
  isLoadingInvitations,
  isProfileMenuOpen,
  loadInvitations,
  logout,
  navigate,
  onAcceptInvitation,
  onOpenHelp,
  onRejectInvitation,
  selectedProject,
  setInvitationError,
  setInvitationMenuOpen,
  setInvitationPasswordById,
  setProfileMenuOpen,
  user,
  workspaceTitle,
}) {
  return (
    <header className="topbar">
      <div className="topbar-title">
        <p className="eyebrow">{workspaceTitle}{selectedProject ? ` / ${selectedProject.name}` : ''}</p>
      </div>
      <div className="topbar-actions">
        <div
          className="notification-menu-wrap"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setInvitationMenuOpen(false);
            }
          }}
        >
          <button
            className="icon-button notification-button"
            onClick={() => {
              if (!isInvitationMenuOpen) {
                loadInvitations();
              }
              setInvitationMenuOpen((current) => !current);
            }}
            type="button"
            aria-label="알림"
            aria-expanded={isInvitationMenuOpen}
          >
            <Bell size={18} />
            {invitations.length ? <span className="notification-badge">{invitations.length}</span> : null}
          </button>
          {isInvitationMenuOpen ? (
            <div className="notification-menu" role="menu" aria-label="알림">
              <div className="notification-menu-header">
                <strong>알림</strong>
                {invitations.length ? <span>{invitations.length}개</span> : null}
              </div>
              {invitationError ? <p className="notification-error">{invitationError}</p> : null}
              {isLoadingInvitations ? <div className="notification-empty">알림을 불러오는 중입니다.</div> : null}
              {!isLoadingInvitations && invitations.length === 0 ? (
                <div className="notification-empty">새 알림이 없습니다.</div>
              ) : null}
              {invitations.length ? (
                <section className="notification-section" aria-label="프로젝트 초대">
                  <div className="notification-section-title">
                    <span>프로젝트 초대</span>
                    <small>{invitations.length}</small>
                  </div>
                  <div className="notification-list">
                    {invitations.map((invitation) => (
                      <article className="notification-item" key={invitation.id}>
                        <div>
                          <strong>{invitation.projectName}</strong>
                          <span>{invitation.role} 권한으로 초대되었습니다.</span>
                        </div>
                        <input
                          aria-label={`${invitation.projectName} 초대 비밀번호`}
                          disabled={invitationActionId === invitation.id}
                          onChange={(event) => {
                            setInvitationError('');
                            setInvitationPasswordById((current) => ({
                              ...current,
                              [invitation.id]: event.target.value,
                            }));
                          }}
                          placeholder="초대 비밀번호"
                          type="password"
                          value={invitationPasswordById[invitation.id] ?? ''}
                        />
                        <div className="notification-actions">
                          <button
                            className="secondary-button compact-button"
                            disabled={invitationActionId === invitation.id}
                            onClick={() => onRejectInvitation(invitation)}
                            type="button"
                          >
                            거절
                          </button>
                          <button
                            className="primary-button compact-button"
                            disabled={invitationActionId === invitation.id}
                            onClick={() => onAcceptInvitation(invitation)}
                            type="button"
                          >
                            {invitationActionId === invitation.id ? '처리 중' : '수락'}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          ) : null}
        </div>
        <button className="icon-button" onClick={onOpenHelp} type="button" aria-label="도움말">
          <CircleHelp size={18} />
        </button>
        <div
          className="profile-menu-wrap"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setProfileMenuOpen(false);
            }
          }}
        >
          <button
            className="avatar-chip"
            aria-label="사용자 메뉴"
            aria-expanded={isProfileMenuOpen}
            onClick={() => setProfileMenuOpen((current) => !current)}
            type="button"
          >
            {(user?.nickname ?? user?.email ?? 'U').slice(0, 1).toUpperCase()}
          </button>
          {isProfileMenuOpen ? (
            <div className="profile-menu" role="menu" aria-label="사용자 메뉴">
              <div className="profile-menu-user">
                <strong>{user?.nickname ?? '사용자'}</strong>
                <small>{user?.email}</small>
              </div>
              <button
                className="profile-menu-item"
                onClick={() => {
                  setProfileMenuOpen(false);
                  navigate('/account-settings/general');
                }}
                role="menuitem"
                type="button"
              >
                <Settings size={15} />
                설정
              </button>
              <button
                className="profile-menu-item"
                onClick={() => {
                  setProfileMenuOpen(false);
                  logout();
                }}
                role="menuitem"
                type="button"
              >
                <LogOut size={15} />
                로그아웃
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
