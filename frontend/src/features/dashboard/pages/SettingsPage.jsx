import { Bell, CalendarClock, Database, Github, Pencil, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api';
import { createProjectLink, deleteProjectLink, getProjectLinks } from '../projectApi';
import { useDashboardRouteContext } from '../DashboardRouteContext';

const projectRuleItems = [
  '새 카드는 TODO에서 시작합니다.',
  'DONE 이동 시 완료일은 서버에서 자동 입력합니다.',
  '마감일이 지난 미완료 카드는 보드에서 위험 상태로 강조합니다.',
];

export function SettingsPage() {
  const {
    canManageProject,
    isProjectBusy,
    openMemberModal,
    requestDeleteProject,
    saveProjectSettings,
    selectedProject,
    startEditProject,
  } = useDashboardRouteContext();
  const [settingsForm, setSettingsForm] = useState({});
  const [links, setLinks] = useState([]);
  const [linkForm, setLinkForm] = useState({ description: '', title: '', type: 'DEPLOYMENT', url: '' });
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isLoadingLinks, setIsLoadingLinks] = useState(false);
  const [isSavingLink, setIsSavingLink] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState('');
  const [settingsError, setSettingsError] = useState('');

  useEffect(() => {
    if (!selectedProject) {
      return;
    }
    setSettingsForm({
      autoCompleteOnDone: selectedProject.autoCompleteOnDone ?? true,
      deadlineWarningDays: selectedProject.deadlineWarningDays ?? 3,
      defaultInviteRole: selectedProject.defaultInviteRole ?? 'EDITOR',
      defaultTaskStatus: selectedProject.defaultTaskStatus ?? 'TODO',
      dueDate: selectedProject.dueDate ?? '',
      goal: selectedProject.goal ?? '',
      inviteExpirationHours: selectedProject.inviteExpirationHours ?? 72,
      notifyCardChanges: selectedProject.notifyCardChanges ?? true,
      notifyDocumentChanges: selectedProject.notifyDocumentChanges ?? true,
      notifyMentions: selectedProject.notifyMentions ?? true,
      notifyMessages: selectedProject.notifyMessages ?? true,
      startDate: selectedProject.startDate ?? '',
      status: selectedProject.status ?? 'ACTIVE',
    });
  }, [selectedProject]);

  useEffect(() => {
    if (!selectedProject) {
      return;
    }
    let ignore = false;
    async function loadLinks() {
      setIsLoadingLinks(true);
      setSettingsError('');
      try {
        const nextLinks = await getProjectLinks(selectedProject.id);
        if (!ignore) {
          setLinks(nextLinks);
        }
      } catch (err) {
        if (!ignore) {
          setSettingsError(getApiErrorMessage(err));
        }
      } finally {
        if (!ignore) {
          setIsLoadingLinks(false);
        }
      }
    }
    loadLinks();
    return () => {
      ignore = true;
    };
  }, [selectedProject]);

  if (!selectedProject) {
    return null;
  }

  const updateSettingsField = (key, value) => {
    setSettingsForm((current) => ({ ...current, [key]: value }));
  };

  const handleSettingsSubmit = async (event) => {
    event.preventDefault();
    setIsSavingSettings(true);
    setSettingsError('');
    setSettingsMessage('');
    try {
      await saveProjectSettings(selectedProject.id, {
        ...settingsForm,
        deadlineWarningDays: Number(settingsForm.deadlineWarningDays),
        dueDate: settingsForm.dueDate || null,
        inviteExpirationHours: Number(settingsForm.inviteExpirationHours),
        startDate: settingsForm.startDate || null,
      });
      setSettingsMessage('프로젝트 설정을 저장했습니다.');
    } catch (err) {
      setSettingsError(getApiErrorMessage(err));
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleLinkSubmit = async (event) => {
    event.preventDefault();
    setIsSavingLink(true);
    setSettingsError('');
    setSettingsMessage('');
    try {
      const createdLink = await createProjectLink(selectedProject.id, linkForm);
      setLinks((current) => [createdLink, ...current]);
      setLinkForm({ description: '', title: '', type: 'DEPLOYMENT', url: '' });
      setSettingsMessage('외부 링크를 추가했습니다.');
    } catch (err) {
      setSettingsError(getApiErrorMessage(err));
    } finally {
      setIsSavingLink(false);
    }
  };

  const removeLink = async (linkId) => {
    setSettingsError('');
    try {
      await deleteProjectLink(selectedProject.id, linkId);
      setLinks((current) => current.filter((link) => link.id !== linkId));
    } catch (err) {
      setSettingsError(getApiErrorMessage(err));
    }
  };

  return (
    <section className="feature-panel">
      <div className="feature-panel-header">
        <div>
          <p className="eyebrow">Settings</p>
          <h2>프로젝트 설정</h2>
        </div>
      </div>
      <div className="settings-grid">
        {settingsError ? <p className="feature-error settings-grid-full">{settingsError}</p> : null}
        {settingsMessage ? <p className="settings-success-message settings-grid-full">{settingsMessage}</p> : null}
        <article className="settings-card">
          <CalendarClock size={18} />
          <h3>프로젝트 정보</h3>
          <p>{selectedProject.description || '설명이 없습니다.'}</p>
          {canManageProject ? (
            <button className="secondary-button compact-button" onClick={() => startEditProject(selectedProject)} type="button">
              <Pencil size={15} />
              정보 수정
            </button>
          ) : null}
        </article>
        <article className="settings-card">
          <Users size={18} />
          <h3>멤버 관리</h3>
          <p>OWNER는 초대, 권한 변경, 멤버 제거를 관리할 수 있습니다.</p>
          {canManageProject ? (
            <button className="secondary-button compact-button" onClick={openMemberModal} type="button">
              <Users size={15} />
              멤버 열기
            </button>
          ) : null}
        </article>
        <article className="settings-card">
          <ShieldCheck size={18} />
          <h3>협업 정책</h3>
          <p>기본 초대 권한과 초대 비밀번호 만료 시간을 저장합니다.</p>
        </article>
        <form className="settings-card settings-card-wide settings-form-card" onSubmit={handleSettingsSubmit}>
          <CalendarClock size={18} />
          <h3>기본 정보와 작업 규칙</h3>
          <div className="settings-form-grid">
            <label className="field-group">
              <span>상태</span>
              <input maxLength={30} onChange={(event) => updateSettingsField('status', event.target.value)} value={settingsForm.status ?? ''} />
            </label>
            <label className="field-group">
              <span>목표</span>
              <input maxLength={500} onChange={(event) => updateSettingsField('goal', event.target.value)} value={settingsForm.goal ?? ''} />
            </label>
            <label className="field-group">
              <span>시작일</span>
              <input onChange={(event) => updateSettingsField('startDate', event.target.value)} type="date" value={settingsForm.startDate ?? ''} />
            </label>
            <label className="field-group">
              <span>마감일</span>
              <input onChange={(event) => updateSettingsField('dueDate', event.target.value)} type="date" value={settingsForm.dueDate ?? ''} />
            </label>
            <label className="field-group">
              <span>기본 초대 권한</span>
              <select onChange={(event) => updateSettingsField('defaultInviteRole', event.target.value)} value={settingsForm.defaultInviteRole ?? 'EDITOR'}>
                <option value="EDITOR">EDITOR</option>
                <option value="VIEWER">VIEWER</option>
              </select>
            </label>
            <label className="field-group">
              <span>초대 만료 시간</span>
              <input min="1" max="720" onChange={(event) => updateSettingsField('inviteExpirationHours', event.target.value)} type="number" value={settingsForm.inviteExpirationHours ?? 72} />
            </label>
            <label className="field-group">
              <span>기본 카드 상태</span>
              <select onChange={(event) => updateSettingsField('defaultTaskStatus', event.target.value)} value={settingsForm.defaultTaskStatus ?? 'TODO'}>
                <option value="TODO">TODO</option>
                <option value="DOING">DOING</option>
                <option value="DONE">DONE</option>
              </select>
            </label>
            <label className="field-group">
              <span>마감 경고일</span>
              <input min="0" max="365" onChange={(event) => updateSettingsField('deadlineWarningDays', event.target.value)} type="number" value={settingsForm.deadlineWarningDays ?? 3} />
            </label>
          </div>
          <div className="settings-toggle-list">
            {[
              ['autoCompleteOnDone', 'DONE 이동 시 완료일 자동 입력'],
              ['notifyCardChanges', '카드 변경 알림'],
              ['notifyDocumentChanges', '문서 변경 알림'],
              ['notifyMessages', '메시지 알림'],
              ['notifyMentions', '멘션 알림'],
            ].map(([key, label]) => (
              <label key={key}>
                <input checked={Boolean(settingsForm[key])} onChange={(event) => updateSettingsField(key, event.target.checked)} type="checkbox" />
                <span><strong>{label}</strong></span>
              </label>
            ))}
          </div>
          <ul className="settings-check-list">
            {projectRuleItems.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <button className="primary-button compact-button" disabled={!canManageProject || isSavingSettings} type="submit">
            {isSavingSettings ? '저장 중' : '설정 저장'}
          </button>
        </form>
        <article className="settings-card settings-card-wide">
          <Github size={18} />
          <h3>외부 리소스</h3>
          <p>GitHub 저장소는 형상 관리 탭에서 연결하고, 배포/디자인/문서 링크는 이곳에서 관리합니다.</p>
          <form className="settings-link-form" onSubmit={handleLinkSubmit}>
            <select onChange={(event) => setLinkForm((current) => ({ ...current, type: event.target.value }))} value={linkForm.type}>
              <option value="DEPLOYMENT">배포</option>
              <option value="DESIGN">디자인</option>
              <option value="DOCUMENT">문서</option>
              <option value="OTHER">기타</option>
            </select>
            <input maxLength={100} onChange={(event) => setLinkForm((current) => ({ ...current, title: event.target.value }))} placeholder="제목" required value={linkForm.title} />
            <input maxLength={500} onChange={(event) => setLinkForm((current) => ({ ...current, url: event.target.value }))} placeholder="https://..." required value={linkForm.url} />
            <input maxLength={300} onChange={(event) => setLinkForm((current) => ({ ...current, description: event.target.value }))} placeholder="설명" value={linkForm.description} />
            <button className="secondary-button compact-button" disabled={!canManageProject || isSavingLink} type="submit">
              {isSavingLink ? '추가 중' : '링크 추가'}
            </button>
          </form>
          <div className="settings-link-list">
            {isLoadingLinks ? <p>링크를 불러오는 중입니다.</p> : null}
            {!isLoadingLinks && links.length === 0 ? <p>등록된 외부 링크가 없습니다.</p> : null}
            {links.map((link) => (
              <div className="settings-link-item" key={link.id}>
                <span>{link.type}</span>
                <a href={link.url} rel="noreferrer" target="_blank">{link.title}</a>
                {canManageProject ? (
                  <button className="icon-button mini-icon-button" onClick={() => removeLink(link.id)} type="button" aria-label="링크 삭제">
                    <Trash2 size={14} />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </article>
        <article className="settings-card">
          <Bell size={18} />
          <h3>알림 범위</h3>
          <p>현재는 초대, 문서 변경, 메시지 수신을 중심으로 동기화합니다. 카드/댓글/멘션 알림은 통합 알림으로 확장합니다.</p>
        </article>
        <article className="settings-card danger-settings-card">
          <Database size={18} />
          <h3>위험 작업</h3>
          <p>프로젝트 삭제 시 카드, 문서, 메시지, 활동 기록이 함께 삭제됩니다.</p>
          {canManageProject ? (
            <button
              className="secondary-button compact-button danger-text-button"
              disabled={isProjectBusy}
              onClick={() => requestDeleteProject(selectedProject)}
              type="button"
            >
              <Trash2 size={15} />
              프로젝트 삭제
            </button>
          ) : null}
        </article>
      </div>
    </section>
  );
}
