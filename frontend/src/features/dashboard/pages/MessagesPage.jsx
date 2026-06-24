import { Download, File, Image, Plus, SendHorizontal, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDashboardRouteContext } from '../DashboardRouteContext';
import { getProjectMessageAttachmentUrl } from '../collaborationApi';

const MESSAGE_IMAGE_MAX_SIZE_BYTES = 3 * 1024 * 1024;
const MESSAGE_IMAGE_ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function MessagesPage() {
  const {
    deletingMessageId,
    formatDateTime,
    handleMessageFormChange,
    isLoadingMessages,
    isSendingMessage,
    isUploadingMessageImage,
    messageError,
    messageForm,
    messages,
    removeMessage,
    selectedMessageMember,
    selectedProject,
    submitMessage,
    submitMessageImage,
    user,
  } = useDashboardRouteContext();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');
  const messageListRef = useRef(null);
  const messageInputRef = useRef(null);
  const imageInputRef = useRef(null);

  useEffect(() => {
    const list = messageListRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  }, [messages, selectedMessageMember?.userId]);

  useEffect(() => {
    const input = messageInputRef.current;
    if (!input) {
      return;
    }
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
  }, [messageForm.content]);

  if (!selectedProject) {
    return null;
  }

  if (!selectedMessageMember) {
    return <div className="message-empty-state">왼쪽 멤버 목록에서 대화 상대를 선택해주세요.</div>;
  }

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    if (!MESSAGE_IMAGE_ALLOWED_TYPES.has(file.type)) {
      setUploadNotice('JPEG, PNG, WebP 이미지만 업로드할 수 있습니다.');
      setIsUploadModalOpen(true);
      return;
    }
    if (file.size > MESSAGE_IMAGE_MAX_SIZE_BYTES) {
      setUploadNotice('이미지는 3MB 이하만 업로드할 수 있습니다.');
      setIsUploadModalOpen(true);
      return;
    }
    const uploaded = await submitMessageImage(file);
    if (uploaded) {
      setIsUploadModalOpen(false);
      setUploadNotice('');
    }
  };

  const downloadImage = async (message) => {
    try {
      setUploadNotice('');
      const { url } = await getProjectMessageAttachmentUrl(selectedProject.id, message.id);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = message.attachmentFileName || 'image';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch {
      setUploadNotice('이미지 다운로드 URL을 발급하지 못했습니다.');
      setIsUploadModalOpen(true);
    }
  };

  return (
    <section className="direct-message-page">
      <header className="direct-message-header">
        <span className="message-member-avatar large">
          {(selectedMessageMember.nickname || selectedMessageMember.email || 'U').slice(0, 1).toUpperCase()}
        </span>
        <div>
          <strong>{selectedMessageMember.nickname}</strong>
          <small>{selectedMessageMember.email}</small>
        </div>
      </header>

      <div className="direct-message-list" ref={messageListRef}>
        {isLoadingMessages ? <div className="message-empty-state">대화 내용을 불러오는 중입니다.</div> : null}
        {!isLoadingMessages && messages.length === 0 ? (
          <div className="message-empty-state">아직 대화가 없습니다. 첫 메시지를 보내보세요.</div>
        ) : null}
        {messages.map((message) => {
          const isOwn = Number(message.authorUserId) === Number(user?.id);
          return (
            <div className="direct-message-row" data-own={isOwn} key={message.id}>
              <article className="direct-message-bubble" data-own={isOwn}>
                {message.attachmentType === 'IMAGE' ? (
                  <div className="message-image-attachment">
                    <a href={message.attachmentUrl} target="_blank" rel="noreferrer">
                      <img alt={message.attachmentFileName || '메시지 이미지'} src={message.attachmentUrl} />
                    </a>
                    <span>{message.attachmentFileName}</span>
                  </div>
                ) : null}
                {message.content ? <p>{message.content}</p> : null}
                <footer>
                  <time>{formatDateTime(message.createdAt)}</time>
                  {message.attachmentType === 'IMAGE' ? (
                    <button onClick={() => downloadImage(message)} type="button" aria-label="이미지 다운로드">
                      <Download size={12} />
                    </button>
                  ) : null}
                  {isOwn ? (
                    <button
                      disabled={deletingMessageId === message.id}
                      onClick={() => removeMessage(message.id)}
                      type="button"
                      aria-label="메시지 삭제"
                    >
                      <Trash2 size={12} />
                    </button>
                  ) : null}
                </footer>
              </article>
            </div>
          );
        })}
      </div>

      {messageError ? <p className="feature-error direct-message-error">{messageError}</p> : null}
      <input
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={handleImageChange}
        ref={imageInputRef}
        type="file"
      />
      <form className="direct-message-composer" onSubmit={submitMessage}>
        <button
          className="message-attachment-button"
          onClick={() => {
            setUploadNotice('');
            setIsUploadModalOpen(true);
          }}
          type="button"
          aria-label="이미지 또는 파일 첨부"
        >
          <Plus size={20} />
        </button>
        <textarea
          aria-label="메시지 입력"
          maxLength={1000}
          name="content"
          onChange={handleMessageFormChange}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && event.ctrlKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder={`${selectedMessageMember.nickname}님에게 메시지 보내기`}
          ref={messageInputRef}
          rows={1}
          value={messageForm.content}
        />
        <button
          className="message-send-button"
          disabled={isSendingMessage || !messageForm.content.trim()}
          type="submit"
          aria-label="메시지 전송"
        >
          <SendHorizontal size={18} />
        </button>
      </form>

      {isUploadModalOpen ? (
        <div className="message-upload-backdrop" role="presentation">
          <div className="message-upload-modal" role="dialog" aria-modal="true" aria-labelledby="message-upload-title">
            <header>
              <strong id="message-upload-title">첨부 항목 선택</strong>
              <button onClick={() => setIsUploadModalOpen(false)} type="button" aria-label="첨부 모달 닫기">
                <X size={16} />
              </button>
            </header>
            <div className="message-upload-options">
              <button
                disabled={isUploadingMessageImage}
                onClick={() => imageInputRef.current?.click()}
                type="button"
              >
                <Image size={20} />
                <span>{isUploadingMessageImage ? '업로드 중' : '이미지'}</span>
              </button>
              <button onClick={() => setUploadNotice('파일 업로드는 후속 기능입니다.')} type="button">
                <File size={20} />
                <span>파일</span>
              </button>
            </div>
            {uploadNotice ? <p>{uploadNotice}</p> : <small>계정당 1회, 3MB 이하의 JPEG, PNG, WebP 이미지만 업로드할 수 있습니다.</small>}
          </div>
        </div>
      ) : null}
    </section>
  );
}
