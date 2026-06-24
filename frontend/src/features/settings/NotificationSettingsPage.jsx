import { useSettingsPreferences } from './settingsPreferences';

const notificationOptions = [
  ['invitation', '프로젝트 초대', '새 초대와 초대 상태 변경을 알립니다.'],
  ['message', '메시지', '1:1 대화 수신 상태를 알립니다.'],
  ['document', '문서 변경', '문서 생성과 수정 상태를 알립니다.'],
  ['card', '카드 변경', '카드 생성, 수정, 이동 상태를 알립니다.'],
  ['mention', '멘션', '댓글 또는 메시지 멘션 알림 확장에 사용합니다.'],
];

export function NotificationSettingsPage() {
  const [preferences, setPreferences] = useSettingsPreferences();

  const toggleNotification = (key) => {
    setPreferences((current) => ({
      ...current,
      notifications: {
        ...current.notifications,
        [key]: !current.notifications[key],
      },
    }));
  };

  return (
    <div className="account-settings-page">
      <header className="account-settings-page-header">
        <p className="eyebrow">Notifications</p>
        <h1>알림</h1>
        <p>개인별 알림 수신 범위를 설정합니다.</p>
      </header>
      <section className="account-settings-section settings-stack-section">
        <div>
          <h2>수신 항목</h2>
          <p>현재 값은 브라우저에 저장되며 서버 영속 설정은 후속 API에서 연결합니다.</p>
        </div>
        <div className="settings-toggle-list">
          {notificationOptions.map(([key, label, description]) => (
            <label key={key}>
              <input checked={preferences.notifications[key]} onChange={() => toggleNotification(key)} type="checkbox" />
              <span>
                <strong>{label}</strong>
                <small>{description}</small>
              </span>
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
