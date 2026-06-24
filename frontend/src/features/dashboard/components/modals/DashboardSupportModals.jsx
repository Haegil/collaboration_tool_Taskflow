import { Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

function ModalShell({ children, className, labelledBy, onBackdropPointerDown, onBackdropPointerUp }) {
  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="modal-backdrop"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      onPointerDown={onBackdropPointerDown}
      onPointerUp={onBackdropPointerUp}
      role="presentation"
    >
      <motion.section
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={className}
        exit={{ opacity: 0, scale: 0.98, y: 8 }}
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        transition={{ duration: 0.16, ease: 'easeOut' }}
      >
        {children}
      </motion.section>
    </motion.div>
  );
}

export function ProjectDetailModal({
  isOpen,
  onBackdropPointerDown,
  onBackdropPointerUp,
  onClose,
  selectedProject,
  selectedProjectRole,
}) {
  return (
    <AnimatePresence>
      {selectedProject && isOpen ? (
        <ModalShell
          className="app-modal project-detail-modal"
          labelledBy="project-detail-title"
          onBackdropPointerDown={onBackdropPointerDown}
          onBackdropPointerUp={onBackdropPointerUp(onClose)}
        >
          <div className="side-card-header">
            <div>
              <p className="eyebrow">Project Detail</p>
              <h2 id="project-detail-title">{selectedProject.name}</h2>
            </div>
            <button className="icon-button mini-icon-button" onClick={onClose} type="button" aria-label="닫기">
              <X size={15} />
            </button>
          </div>
          <div className="project-detail">
            <dl>
              <div>
                <dt>프로젝트 이름</dt>
                <dd>{selectedProject.name}</dd>
              </div>
              <div>
                <dt>설명</dt>
                <dd>{selectedProject.description || '설명이 없습니다.'}</dd>
              </div>
              <div>
                <dt>내 권한</dt>
                <dd>{selectedProjectRole}</dd>
              </div>
            </dl>
          </div>
        </ModalShell>
      ) : null}
    </AnimatePresence>
  );
}

export function HelpModal({ helpContent, isOpen, onBackdropPointerDown, onBackdropPointerUp, onClose }) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <ModalShell
          className="app-modal help-modal"
          labelledBy="help-modal-title"
          onBackdropPointerDown={onBackdropPointerDown}
          onBackdropPointerUp={onBackdropPointerUp(onClose)}
        >
          <div className="side-card-header">
            <div>
              <p className="eyebrow">Help</p>
              <h2 id="help-modal-title">{helpContent.title}</h2>
            </div>
            <button className="icon-button mini-icon-button" onClick={onClose} type="button" aria-label="닫기">
              <X size={15} />
            </button>
          </div>
          <div className="help-content">
            {helpContent.items.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        </ModalShell>
      ) : null}
    </AnimatePresence>
  );
}

export function ConfirmDeleteDialog({
  confirmRequest,
  isDeletingProject,
  isDeletingTask,
  onBackdropPointerDown,
  onBackdropPointerUp,
  onClose,
  onConfirm,
}) {
  const isDeleting = isDeletingProject || isDeletingTask;

  return (
    <AnimatePresence>
      {confirmRequest ? (
        <ModalShell
          className="confirm-dialog"
          labelledBy="confirm-title"
          onBackdropPointerDown={onBackdropPointerDown}
          onBackdropPointerUp={onBackdropPointerUp(() => {
            if (!isDeleting) {
              onClose();
            }
          })}
        >
          <div className="side-card-header">
            <h2 id="confirm-title">{confirmRequest.type === 'project' ? '프로젝트 삭제' : '카드 삭제'}</h2>
            <button className="icon-button mini-icon-button" onClick={onClose} type="button" aria-label="닫기">
              <X size={15} />
            </button>
          </div>
          <p>
            <strong>{confirmRequest.name}</strong>
            {confirmRequest.type === 'project' ? ' 프로젝트를 삭제할까요?' : ' 카드를 삭제할까요?'}
          </p>
          <span>{confirmRequest.description}</span>
          <div className="form-actions">
            <button
              className="secondary-button compact-button"
              disabled={isDeleting}
              onClick={onClose}
              type="button"
            >
              취소
            </button>
            <button
              className="primary-button compact-button danger-confirm-button"
              disabled={isDeleting}
              onClick={onConfirm}
              type="button"
            >
              <Trash2 size={16} />
              {isDeleting ? '삭제 중' : '삭제'}
            </button>
          </div>
        </ModalShell>
      ) : null}
    </AnimatePresence>
  );
}
