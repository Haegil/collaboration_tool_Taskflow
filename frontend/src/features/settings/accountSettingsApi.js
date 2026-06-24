import { api } from '../../lib/api';

export async function updateMyProfile({ avatarUrl, displayName, nickname }) {
  const response = await api.patch('/users/me/profile', { avatarUrl, displayName, nickname });
  return response.data;
}

export async function changeMyPassword({ currentPassword, newPassword }) {
  await api.post('/users/me/password', { currentPassword, newPassword });
}

export async function getMySettings() {
  const response = await api.get('/users/me/settings');
  return response.data;
}

export async function updateMySettings(settings) {
  const response = await api.patch('/users/me/settings', settings);
  return response.data;
}
