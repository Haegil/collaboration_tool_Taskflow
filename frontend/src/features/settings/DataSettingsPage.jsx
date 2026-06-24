import { Download, Trash2 } from 'lucide-react';

const dataItems = [
  '내가 소유한 프로젝트',
  '내가 참여 중인 프로젝트',
  '문서, 카드, 메시지, 활동 기록',
  'GitHub 저장소 연결 메타데이터',
];

export function DataSettingsPage() {
  return (
    <div className="account-settings-page">
      <header className="account-settings-page-header">
        <p className="eyebrow">Data</p>
        <h1>데이터</h1>
        <p>계정 데이터 내보내기와 회원 탈퇴 정책을 확인합니다.</p>
      </header>
      <section className="account-settings-section settings-stack-section">
        <div>
          <h2>내보내기 범위</h2>
          <p>데이터 export API가 추가되면 아래 범위를 기준으로 파일을 생성합니다.</p>
        </div>
        <ul className="settings-check-list">
          {dataItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <button className="secondary-button compact-button" disabled type="button">
          <Download size={15} />
          준비 중
        </button>
      </section>
      <section className="account-settings-section danger-settings-card">
        <div>
          <h2>회원 탈퇴</h2>
          <p>소유 프로젝트 처리 정책과 재인증 API가 필요하므로 후속 작업에서 연결합니다.</p>
        </div>
        <button className="secondary-button compact-button danger-text-button" disabled type="button">
          <Trash2 size={15} />
          준비 중
        </button>
      </section>
    </div>
  );
}
