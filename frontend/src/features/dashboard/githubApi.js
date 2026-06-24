import { api } from '../../lib/api';

export async function getRepositoryConnection(projectId) {
  const response = await api.get(`/projects/${projectId}/repository`, {
    validateStatus: (status) => (status >= 200 && status < 300) || status === 204,
  });
  return response.status === 204 ? null : response.data;
}

export async function saveRepositoryConnection(projectId, payload) {
  const response = await api.put(`/projects/${projectId}/repository`, payload);
  return response.data;
}

export async function getRepositoryBranches(projectId) {
  const response = await api.get(`/projects/${projectId}/repository/branches`);
  return response.data;
}

export async function getRepositoryTree(projectId, branch) {
  const response = await api.get(`/projects/${projectId}/repository/tree`, {
    params: branch ? { branch } : undefined,
  });
  return response.data;
}

export async function getRepositoryFile(projectId, path, branch) {
  const response = await api.get(`/projects/${projectId}/repository/files`, {
    params: { path, ...(branch ? { branch } : {}) },
  });
  return response.data;
}
