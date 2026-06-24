import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';
import { useSettingsPreferences } from './settingsPreferences';

export function GeneralSettingsPage() {
  const { isDarkMode, toggleTheme } = useTheme();
  const [preferences, setPreferences] = useSettingsPreferences();
  const updatePreference = (key, value) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="account-settings-page">
      <header className="account-settings-page-header">
        <p className="eyebrow">General</p>
        <h1>일반</h1>
        <p>TaskFlow 전반에 적용되는 환경을 설정합니다.</p>
      </header>
      <section className="account-settings-section">
        <div>
          <h2>화면 테마</h2>
          <p>대시보드와 설정 화면에 사용할 테마를 선택합니다.</p>
        </div>
        <button className="theme-toggle settings-theme-toggle" onClick={toggleTheme} type="button" aria-label="테마 전환">
          {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
          {isDarkMode ? '라이트 테마로 변경' : '다크 테마로 변경'}
        </button>
      </section>
      <section className="account-settings-section">
        <div>
          <h2>화면 밀도</h2>
          <p>반복 업무에서 사용할 정보 밀도를 선택합니다.</p>
        </div>
        <div className="settings-segmented-control" role="group" aria-label="화면 밀도">
          {[
            ['comfortable', '기본'],
            ['compact', '조밀'],
          ].map(([value, label]) => (
            <button key={value} data-active={preferences.density === value} onClick={() => updatePreference('density', value)} type="button">
              {label}
            </button>
          ))}
        </div>
      </section>
      <section className="account-settings-section">
        <div>
          <h2>언어</h2>
          <p>현재는 한국어 UI를 기준으로 제공하며 다국어는 후속 확장합니다.</p>
        </div>
        <select className="settings-select" value={preferences.language} onChange={(event) => updatePreference('language', event.target.value)}>
          <option value="ko">한국어</option>
          <option value="en" disabled>English</option>
        </select>
      </section>
    </div>
  );
}
