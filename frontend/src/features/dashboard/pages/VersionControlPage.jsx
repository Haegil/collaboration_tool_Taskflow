import { Check, ExternalLink, GitBranch, Github, RefreshCw, Save, Settings, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDashboardRouteContext } from '../DashboardRouteContext';

const emptyRepositoryForm = {
  repositoryUrl: '',
  selectedBranch: '',
  personalAccessToken: '',
};

export function VersionControlPage() {
  const {
    canManageProject,
    isLoadingRepository,
    isLoadingRepositoryFile,
    isLoadingRepositoryTree,
    isSavingRepository,
    refreshRepositoryTree,
    repositoryBranch,
    repositoryBranches,
    repositoryConnection,
    repositoryError,
    repositoryFile,
    selectRepositoryBranch,
    selectedProject,
    selectedRepositoryFilePath,
    submitRepositoryConnection,
  } = useDashboardRouteContext();
  const [repositoryForm, setRepositoryForm] = useState(emptyRepositoryForm);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [isConnectionModalOpen, setIsConnectionModalOpen] = useState(false);

  useEffect(() => {
    setRepositoryForm({
      repositoryUrl: repositoryConnection?.repositoryUrl ?? '',
      selectedBranch: repositoryConnection?.selectedBranch ?? repositoryConnection?.defaultBranch ?? '',
      personalAccessToken: '',
    });
  }, [repositoryConnection]);

  if (!selectedProject) {
    return null;
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setRepositoryForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'repositoryUrl' && value !== repositoryConnection?.repositoryUrl ? { selectedBranch: '' } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const savedConnection = await submitRepositoryConnection({
      repositoryUrl: repositoryForm.repositoryUrl,
      selectedBranch: repositoryForm.selectedBranch,
      personalAccessToken: repositoryForm.personalAccessToken || null,
    });

    if (savedConnection) {
      setRepositoryForm((current) => ({
        ...current,
        personalAccessToken: '',
        selectedBranch: savedConnection.selectedBranch ?? savedConnection.defaultBranch ?? '',
      }));
      setIsConnectionModalOpen(false);
    }
  };

  const handleSelectBranch = async (branchName) => {
    await selectRepositoryBranch(branchName);
    setRepositoryForm((current) => ({ ...current, selectedBranch: branchName }));
    setIsBranchModalOpen(false);
  };

  return (
    <section className="feature-panel repository-panel">
      <div className="feature-panel-header repository-panel-header">
        <div>
          <p className="eyebrow">Version Control</p>
          <h2>저장소 연결</h2>
        </div>
        <div className="repository-toolbar">
          <button
            className="icon-button tooltip-icon-button"
            disabled={!repositoryConnection || isLoadingRepositoryTree}
            onClick={() => refreshRepositoryTree()}
            type="button"
            aria-label={isLoadingRepositoryTree ? '저장소 동기화 중' : '저장소 새로고침'}
          >
            <RefreshCw size={17} />
            <span>{isLoadingRepositoryTree ? '동기화 중' : '새로고침'}</span>
          </button>
          <button
            className="secondary-button compact-button"
            disabled={!repositoryConnection || repositoryBranches.length === 0}
            onClick={() => setIsBranchModalOpen(true)}
            type="button"
          >
            <GitBranch size={16} />
            {repositoryBranch || '브랜치'}
          </button>
          <button
            className="secondary-button compact-button"
            disabled={!canManageProject}
            onClick={() => setIsConnectionModalOpen(true)}
            type="button"
          >
            <Settings size={16} />
            {repositoryConnection ? '연결 수정' : '저장소 연결'}
          </button>
        </div>
      </div>

      <div className="repository-file-viewer repository-file-viewer-wide">
        {repositoryError ? <p className="feature-error">{repositoryError}</p> : null}
        {isLoadingRepository ? <div className="empty-panel">저장소 연결 정보를 불러오는 중입니다.</div> : null}
        {!isLoadingRepository && !repositoryConnection ? (
          <div className="empty-panel">오른쪽 상단의 저장소 연결 버튼으로 GitHub 저장소를 연결하세요.</div>
        ) : null}
        {repositoryConnection && !selectedRepositoryFilePath ? (
          <div className="empty-panel">
            {isLoadingRepositoryTree ? '저장소 파일을 동기화하는 중입니다.' : '새로고침 버튼으로 파일 트리를 동기화한 뒤 미리볼 파일을 선택하세요.'}
          </div>
        ) : null}
        {isLoadingRepositoryFile ? <div className="empty-panel">파일 내용을 불러오는 중입니다.</div> : null}
        {repositoryFile && !isLoadingRepositoryFile ? (
          <article className="repository-file-card">
            <header>
              <div>
                <p className="eyebrow">{repositoryFile.extension || 'file'}</p>
                <h3>{repositoryFile.path}</h3>
              </div>
              {repositoryFile.htmlUrl ? (
                <a className="icon-button tooltip-icon-button" href={repositoryFile.htmlUrl} rel="noreferrer" target="_blank" aria-label="GitHub에서 열기">
                  <ExternalLink size={17} />
                  <span>GitHub</span>
                </a>
              ) : null}
            </header>
            <pre className="repository-code-preview"><code>{repositoryFile.content}</code></pre>
          </article>
        ) : null}
      </div>

      {isConnectionModalOpen ? (
        <div className="modal-backdrop" role="presentation">
          <section className="app-modal repository-connection-modal" role="dialog" aria-modal="true" aria-labelledby="repository-modal-title">
            <div className="side-card-header">
              <div>
                <p className="eyebrow">GitHub Repository</p>
                <h2 id="repository-modal-title">{repositoryConnection ? '저장소 연결 수정' : '저장소 연결'}</h2>
              </div>
              <button className="icon-button mini-icon-button" onClick={() => setIsConnectionModalOpen(false)} type="button" aria-label="닫기">
                <X size={15} />
              </button>
            </div>
            <form className="repository-connect-form repository-connect-form-modal" onSubmit={handleSubmit}>
              <div className="repository-form-title">
                <Github size={18} />
                <div>
                  <strong>GitHub repository</strong>
                  <small>Public 저장소는 토큰 없이 연결할 수 있고, private 저장소는 classic personal token이 필요합니다.</small>
                </div>
              </div>
              <label>
                저장소 URL
                <input
                  disabled={!canManageProject || isSavingRepository}
                  maxLength={500}
                  name="repositoryUrl"
                  onChange={handleFormChange}
                  placeholder="https://github.com/owner/repository"
                  required
                  type="url"
                  value={repositoryForm.repositoryUrl}
                />
              </label>
              <div className="repository-form-grid">
                <label>
                  기본 브랜치
                  <input
                    disabled={!canManageProject || isSavingRepository}
                    maxLength={100}
                    name="selectedBranch"
                    onChange={handleFormChange}
                    placeholder="main"
                    type="text"
                    value={repositoryForm.selectedBranch}
                  />
                </label>
                <label>
                  Personal token
                  <input
                    autoComplete="off"
                    disabled={!canManageProject || isSavingRepository}
                    maxLength={500}
                    name="personalAccessToken"
                    onChange={handleFormChange}
                    placeholder={repositoryConnection?.tokenConfigured ? '새 토큰 입력 시 교체' : 'private 저장소일 때 입력'}
                    type="password"
                    value={repositoryForm.personalAccessToken}
                  />
                </label>
              </div>
              <div className="form-actions">
                <button className="primary-button compact-button" disabled={!canManageProject || isSavingRepository} type="submit">
                  <Save size={16} />
                  {isSavingRepository ? '저장 중' : repositoryConnection ? '연결 수정' : '저장소 연결'}
                </button>
                <button className="secondary-button compact-button" disabled={isSavingRepository} onClick={() => setIsConnectionModalOpen(false)} type="button">
                  <X size={16} />
                  취소
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {isBranchModalOpen ? (
        <div className="modal-backdrop" role="presentation">
          <section className="app-modal branch-modal" role="dialog" aria-modal="true" aria-labelledby="branch-modal-title">
            <div className="side-card-header">
              <div>
                <p className="eyebrow">Branches</p>
                <h2 id="branch-modal-title">브랜치 선택</h2>
              </div>
              <button className="icon-button mini-icon-button" onClick={() => setIsBranchModalOpen(false)} type="button" aria-label="닫기">
                <X size={15} />
              </button>
            </div>
            <div className="branch-list">
              {repositoryBranches.map((branch) => (
                <button
                  className="branch-item"
                  data-active={branch.name === repositoryBranch}
                  key={branch.name}
                  onClick={() => handleSelectBranch(branch.name)}
                  type="button"
                >
                  <GitBranch size={15} />
                  <span>{branch.name}</span>
                  {branch.name === repositoryBranch ? <Check size={15} /> : null}
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}
