import { useCallback, useEffect, useState } from 'react';
import { getMySettings, updateMySettings } from './accountSettingsApi';

const storageKey = 'taskflow-account-settings';

const defaultPreferences = {
  density: 'comfortable',
  language: 'ko',
  notifications: {
    card: true,
    document: true,
    invitation: true,
    mention: true,
    message: true,
  },
};

function toClientSettings(settings) {
  if (!settings) {
    return defaultPreferences;
  }
  return {
    density: settings.density ?? defaultPreferences.density,
    language: settings.language ?? defaultPreferences.language,
    notifications: {
      invitation: settings.notifyInvitations ?? true,
      message: settings.notifyMessages ?? true,
      document: settings.notifyDocuments ?? true,
      card: settings.notifyCards ?? true,
      mention: settings.notifyMentions ?? true,
    },
  };
}

function toServerSettings(settings) {
  return {
    density: settings.density,
    language: settings.language,
    notifyInvitations: settings.notifications.invitation,
    notifyMessages: settings.notifications.message,
    notifyDocuments: settings.notifications.document,
    notifyCards: settings.notifications.card,
    notifyMentions: settings.notifications.mention,
  };
}

function readPreferences() {
  const stored = window.localStorage.getItem(storageKey);
  if (!stored) {
    return defaultPreferences;
  }

  try {
    return { ...defaultPreferences, ...JSON.parse(stored) };
  } catch {
    return defaultPreferences;
  }
}

export function useSettingsPreferences() {
  const [preferences, setPreferences] = useState(readPreferences);
  const [isLoadingPreferences, setIsLoadingPreferences] = useState(true);
  const [preferenceError, setPreferenceError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadSettings() {
      setIsLoadingPreferences(true);
      setPreferenceError('');
      try {
        const settings = toClientSettings(await getMySettings());
        if (!ignore) {
          setPreferences(settings);
          window.localStorage.setItem(storageKey, JSON.stringify(settings));
        }
      } catch {
        if (!ignore) {
          setPreferenceError('서버 설정을 불러오지 못해 이 브라우저의 저장값을 사용합니다.');
        }
      } finally {
        if (!ignore) {
          setIsLoadingPreferences(false);
        }
      }
    }

    loadSettings();

    return () => {
      ignore = true;
    };
  }, []);

  const updatePreferences = useCallback((updater) => {
    setPreferences((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      updateMySettings(toServerSettings(next)).catch(() => {
        setPreferenceError('설정을 서버에 저장하지 못했습니다.');
      });
      return next;
    });
  }, []);

  return [preferences, updatePreferences, { isLoadingPreferences, preferenceError }];
}
