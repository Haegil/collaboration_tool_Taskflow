import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { updateMyProfile } from './accountSettingsApi';

export function ProfileSettingsPage() {
  const { reloadUser, user } = useAuth();
  const [form, setForm] = useState({ avatarUrl: '', displayName: '', nickname: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setForm({
      avatarUrl: user?.avatarUrl ?? '',
      displayName: user?.displayName ?? '',
      nickname: user?.nickname ?? '',
    });
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setMessage('');
    setError('');
    try {
      await updateMyProfile(form);
      await reloadUser();
      setMessage('회원정보를 저장했습니다.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="account-settings-page">
      <header className="account-settings-page-header">
        <p className="eyebrow">Account</p>
        <h1>회원정보</h1>
        <p>협업 화면에 표시되는 프로필 정보를 관리합니다.</p>
      </header>
      <form className="account-settings-section account-profile-preview" onSubmit={handleSubmit}>
        <div>
          <h2>현재 계정</h2>
          <p>이메일은 로그인 식별자로 사용하므로 이 화면에서는 수정하지 않습니다.</p>
        </div>
        {error ? <p className="feature-error">{error}</p> : null}
        {message ? <p className="settings-success-message">{message}</p> : null}
        <dl>
          <div><dt>닉네임</dt><dd>{user?.nickname ?? '-'}</dd></div>
          <div><dt>표시 이름</dt><dd>{user?.displayName ?? '-'}</dd></div>
          <div><dt>이메일</dt><dd>{user?.email ?? '-'}</dd></div>
        </dl>
        <label className="field-group">
          <span>닉네임</span>
          <input maxLength={30} onChange={(event) => setForm((current) => ({ ...current, nickname: event.target.value }))} required value={form.nickname} />
        </label>
        <label className="field-group">
          <span>표시 이름</span>
          <input maxLength={60} onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))} value={form.displayName} />
        </label>
        <label className="field-group">
          <span>아바타 URL</span>
          <input maxLength={500} onChange={(event) => setForm((current) => ({ ...current, avatarUrl: event.target.value }))} value={form.avatarUrl} />
        </label>
        <button className="primary-button compact-button" disabled={isSaving} type="submit">
          {isSaving ? '저장 중' : '프로필 저장'}
        </button>
      </form>
    </div>
  );
}
