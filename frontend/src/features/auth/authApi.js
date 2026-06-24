import { api } from '../../lib/api';
import { tokenStore } from '../../lib/tokenStore';

export async function signup({ email, password, nickname }) {
  const response = await api.post('/auth/signup', { email, password, nickname });
  return response.data;
}

export async function login({ email, password }) {
  const response = await api.post('/auth/login', { email, password });
  tokenStore.setAccessToken(response.data.accessToken);
  return response.data;
}

export async function getMe() {
  const response = await api.get('/auth/me');
  return response.data;
}

export async function logout() {
  await api.post('/auth/logout');
  tokenStore.clearAccessToken();
}
