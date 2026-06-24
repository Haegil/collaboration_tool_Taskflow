import { ArrowLeft, Bell, Database, ShieldCheck, Settings, UserRound } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const settingsTabs = [
  { label: '일반', path: '/account-settings/general', icon: Settings },
  { label: '회원정보', path: '/account-settings/profile', icon: UserRound },
  { label: '로그인/보안', path: '/account-settings/security', icon: ShieldCheck },
  { label: '알림', path: '/account-settings/notifications', icon: Bell },
  { label: '데이터', path: '/account-settings/data', icon: Database },
];

export function AccountSettingsLayout() {
  const { user } = useAuth();

  return (
    <main className="account-settings-shell">
      <aside className="account-settings-sidebar">
        <div className="account-settings-brand">
          <div className="brand-mark">T</div>
          <div>
            <p className="eyebrow">TaskFlow</p>
            <strong>설정</strong>
          </div>
        </div>
        <Link className="account-settings-back" to="/board">
          <ArrowLeft size={16} />
          대시보드로 돌아가기
        </Link>
        <nav className="account-settings-nav" aria-label="설정 메뉴">
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink className="account-settings-nav-item" key={tab.path} to={tab.path}>
                <Icon size={17} />
                {tab.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="account-settings-user">
          <span>{(user?.nickname ?? user?.email ?? 'U').slice(0, 1).toUpperCase()}</span>
          <div>
            <strong>{user?.nickname ?? '사용자'}</strong>
            <small>{user?.email}</small>
          </div>
        </div>
      </aside>
      <section className="account-settings-content">
        <Outlet />
      </section>
    </main>
  );
}
