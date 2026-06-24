import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="brand-block">
          <div className="brand-mark">T</div>
          <div>
            <p className="eyebrow">TaskFlow</p>
            <h1>프로젝트와 업무를 한 화면에서 관리합니다.</h1>
          </div>
        </div>
        <Outlet />
      </section>
    </main>
  );
}
