import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';

function getErrorTitle(error) {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return '페이지를 찾을 수 없습니다.';
    }

    if (error.status === 401 || error.status === 403) {
      return '접근할 수 없는 화면입니다.';
    }
  }

  return '화면을 불러오지 못했습니다.';
}

function getErrorDescription(error) {
  if (isRouteErrorResponse(error)) {
    return `요청이 정상적으로 처리되지 않았습니다. 상태 코드 ${error.status}입니다.`;
  }

  return '일시적인 오류가 발생했습니다. 새로고침 후에도 반복되면 잠시 뒤 다시 시도해주세요.';
}

export function AppErrorPage() {
  const error = useRouteError();

  return (
    <main className="error-page-shell">
      <section className="error-page-card" role="alert" aria-live="assertive">
        <div className="error-page-icon">
          <AlertTriangle size={22} />
        </div>
        <div>
          <p className="eyebrow">TaskFlow</p>
          <h1>{getErrorTitle(error)}</h1>
          <p className="muted">{getErrorDescription(error)}</p>
        </div>
        <div className="error-page-actions">
          <Link className="primary-button compact-button" to="/">
            <Home size={16} />
            홈으로
          </Link>
          <button className="secondary-button compact-button" onClick={() => window.location.reload()} type="button">
            <RotateCcw size={16} />
            새로고침
          </button>
        </div>
      </section>
    </main>
  );
}
