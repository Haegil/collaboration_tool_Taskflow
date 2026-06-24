import { Github, KeyRound, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { getApiErrorMessage } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { changeMyPassword } from './accountSettingsApi';

export function SecuritySettingsPage() {
  const { user } = useAuth();
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setIsChangingPassword(true);
    setPasswordMessage('');
    setPasswordError('');
    try {
      await changeMyPassword(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '' });
      setPasswordMessage('비밀번호를 변경했습니다. 다른 기기의 세션은 만료됩니다.');
    } catch (err) {
      setPasswordError(getApiErrorMessage(err));
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="account-settings-page">
      <header className="account-settings-page-header">
        <p className="eyebrow">Security</p>
        <h1>로그인/보안</h1>
        <p>계정 접근과 외부 계정 연결 상태를 확인합니다.</p>
      </header>
      <section className="account-settings-section settings-stack-section">
        <div>
          <h2>로그인 계정</h2>
          <p>{user?.email ?? '로그인 이메일을 확인할 수 없습니다.'}</p>
        </div>
        <div className="settings-status-list">
          <span><ShieldCheck size={15} /> Access Token은 메모리에만 보관</span>
          <span><KeyRound size={15} /> Refresh Token은 HttpOnly Cookie 사용</span>
        </div>
      </section>
      <form className="account-settings-section settings-stack-section" onSubmit={handlePasswordSubmit}>
        <div>
          <h2>비밀번호 변경</h2>
          <p>현재 비밀번호를 확인한 뒤 새 비밀번호를 저장합니다.</p>
        </div>
        {passwordError ? <p className="feature-error">{passwordError}</p> : null}
        {passwordMessage ? <p className="settings-success-message">{passwordMessage}</p> : null}
        <div className="settings-form-grid">
          <label className="field-group">
            <span>현재 비밀번호</span>
            <input
              autoComplete="current-password"
              onChange={(event) => setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))}
              required
              type="password"
              value={passwordForm.currentPassword}
            />
          </label>
          <label className="field-group">
            <span>새 비밀번호</span>
            <input
              autoComplete="new-password"
              onChange={(event) => setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))}
              required
              type="password"
              value={passwordForm.newPassword}
            />
          </label>
        </div>
        <button className="primary-button compact-button" disabled={isChangingPassword} type="submit">
          {isChangingPassword ? '변경 중' : '비밀번호 변경'}
        </button>
      </form>
      <section className="account-settings-section">
        <div>
          <h2>GitHub 계정 연결</h2>
          <p>저장소별 Personal token 입력을 줄이기 위해 OAuth 기반 계정 연결을 후속 구현합니다.</p>
        </div>
        <button className="secondary-button compact-button" disabled type="button">
          <Github size={15} />
          준비 중
        </button>
      </section>
    </div>
  );
}
