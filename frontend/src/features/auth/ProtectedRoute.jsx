import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export function ProtectedRoute({ children }) {
  const { isAuthenticated, isChecking } = useAuth();

  if (isChecking) {
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <p className="eyebrow">TaskFlow</p>
          <h1>세션 확인 중</h1>
          <p className="muted">로그인 상태를 확인하고 있습니다.</p>
        </section>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  return children;
}
