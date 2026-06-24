import { Check, FileText, Folder, Pin, X } from 'lucide-react';
import { useDashboardRouteContext } from '../DashboardRouteContext';

export function DocumentsPage() {
  const {
    availableDocumentParents,
    documentError,
    documentForm,
    editingDocumentId,
    formatDateTime,
    handleDocumentFormChange,
    isDocumentModalOpen,
    isLoadingDocuments,
    isSubmittingDocument,
    resetDocumentForm,
    selectedDocument,
    selectedProject,
    submitDocument,
    tasks,
  } = useDashboardRouteContext();

  if (!selectedProject || isLoadingDocuments) {
    return null;
  }

  if (isDocumentModalOpen) {
    const isFolder = documentForm.type === 'FOLDER';

    if (isFolder) {
      return (
        <div className="document-folder-modal-backdrop" role="presentation">
          <form className="document-folder-modal" onSubmit={submitDocument} role="dialog" aria-modal="true" aria-labelledby="document-folder-modal-title">
            <header>
              <div>
                <p className="eyebrow">Directory</p>
                <h3 id="document-folder-modal-title">{editingDocumentId ? '디렉토리 수정' : '새 디렉토리'}</h3>
              </div>
              <button className="icon-button" disabled={isSubmittingDocument} onClick={resetDocumentForm} type="button" aria-label="디렉토리 모달 닫기">
                <X size={16} />
              </button>
            </header>
            <label>
              디렉토리 이름
              <input
                autoFocus
                maxLength={120}
                name="title"
                onChange={handleDocumentFormChange}
                placeholder="디렉토리 이름"
                required
                type="text"
                value={documentForm.title}
              />
            </label>
            <label>
              상위 디렉토리
              <select name="parentId" onChange={handleDocumentFormChange} value={documentForm.parentId}>
                <option value="">프로젝트 루트</option>
                {availableDocumentParents.map((folder) => (
                  <option key={folder.id} value={folder.id}>{folder.title}</option>
                ))}
              </select>
            </label>
            {documentError ? <p className="feature-error">{documentError}</p> : null}
            <footer>
              <button className="secondary-button compact-button" disabled={isSubmittingDocument} onClick={resetDocumentForm} type="button">
                취소
              </button>
              <button className="primary-button compact-button" disabled={isSubmittingDocument} type="submit">
                <Check size={15} />
                {isSubmittingDocument ? '저장 중' : editingDocumentId ? '수정 저장' : '생성'}
              </button>
            </footer>
          </form>
        </div>
      );
    }

    return (
      <form className="document-reader document-editor" onSubmit={submitDocument}>
        <div className="document-reader-toolbar">
          <div className="document-reader-title">
            <span className="document-type-icon"><FileText size={20} /></span>
            <div>
              <p className="eyebrow">Document</p>
              <input
                autoFocus
                className="document-title-input"
                maxLength={120}
                name="title"
                onChange={handleDocumentFormChange}
                placeholder="문서 제목"
                required
                type="text"
                value={documentForm.title}
              />
            </div>
          </div>
          <div className="document-editor-actions">
            <button className="primary-button compact-button" disabled={isSubmittingDocument} type="submit">
              <Check size={15} />
              {isSubmittingDocument ? '저장 중' : editingDocumentId ? '수정 저장' : '생성'}
            </button>
            <button className="secondary-button compact-button" disabled={isSubmittingDocument} onClick={resetDocumentForm} type="button">
              <X size={15} />
              취소
            </button>
          </div>
        </div>
        <div className="document-editor-meta">
          <label>
            상위 디렉토리
            <select name="parentId" onChange={handleDocumentFormChange} value={documentForm.parentId}>
              <option value="">프로젝트 루트</option>
              {availableDocumentParents.map((folder) => (
                <option key={folder.id} value={folder.id}>{folder.title}</option>
              ))}
            </select>
          </label>
          <label>
            연결 카드
            <select name="taskId" onChange={handleDocumentFormChange} value={documentForm.taskId}>
              <option value="">연결 없음</option>
              {tasks.map((task) => <option key={task.id} value={task.id}>{task.title}</option>)}
            </select>
          </label>
          <label className="checkbox-field document-pin-field">
            <input checked={documentForm.pinned} name="pinned" onChange={handleDocumentFormChange} type="checkbox" />
            상단 고정
          </label>
        </div>
        <textarea
          className="document-content-input"
          maxLength={5000}
          name="content"
          onChange={handleDocumentFormChange}
          placeholder="문서 내용을 입력하세요."
          required
          rows={16}
          value={documentForm.content}
        />
        {documentError ? <p className="feature-error">{documentError}</p> : null}
      </form>
    );
  }

  if (selectedDocument?.type !== 'DOCUMENT') {
    return null;
  }

  return (
    <article className="document-reader" data-pinned={selectedDocument.pinned}>
      <div className="document-reader-toolbar">
        <div className="document-reader-title">
          <span className="document-type-icon"><FileText size={20} /></span>
          <div>
            <p className="eyebrow">Document</p>
            <h3>{selectedDocument.title}</h3>
          </div>
          {selectedDocument.pinned ? <span className="linked-task-chip"><Pin size={13} />고정</span> : null}
        </div>
        <dl className="document-reader-meta">
          <div><dt>작성자</dt><dd>{selectedDocument.authorNickname}</dd></div>
          <div><dt>작성 시간</dt><dd>{formatDateTime(selectedDocument.createdAt)}</dd></div>
          <div><dt>연결 카드</dt><dd>{selectedDocument.taskTitle || '연결 없음'}</dd></div>
        </dl>
      </div>
      <div className="document-reader-content">{selectedDocument.content}</div>
    </article>
  );
}
