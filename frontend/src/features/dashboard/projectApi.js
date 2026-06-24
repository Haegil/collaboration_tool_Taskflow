import { api } from '../../lib/api';

export async function getProjects() {
  const response = await api.get('/projects');
  return response.data;
}

export async function createProject({ name, description }) {
  const response = await api.post('/projects', { name, description });
  return response.data;
}

export async function updateProject(id, { name, description }) {
  const response = await api.put(`/projects/${id}`, { name, description });
  return response.data;
}

export async function updateProjectSettings(id, settings) {
  const response = await api.patch(`/projects/${id}/settings`, settings);
  return response.data;
}

export async function deleteProject(id) {
  await api.delete(`/projects/${id}`);
}

export async function getProjectLinks(projectId) {
  const response = await api.get(`/projects/${projectId}/links`);
  return response.data;
}

export async function createProjectLink(projectId, payload) {
  const response = await api.post(`/projects/${projectId}/links`, payload);
  return response.data;
}

export async function updateProjectLink(projectId, linkId, payload) {
  const response = await api.put(`/projects/${projectId}/links/${linkId}`, payload);
  return response.data;
}

export async function deleteProjectLink(projectId, linkId) {
  await api.delete(`/projects/${projectId}/links/${linkId}`);
}

export async function getProjectMembers(projectId) {
  const response = await api.get(`/projects/${projectId}/members`);
  return response.data;
}

export async function inviteProjectMember(projectId, { email, invitePassword, role }) {
  const response = await api.post(`/projects/${projectId}/members`, { email, invitePassword, role });
  return response.data;
}

export async function getMemberInvitations() {
  const response = await api.get('/member-invitations');
  return response.data;
}

export async function acceptMemberInvitation(memberId, invitePassword) {
  const response = await api.post(`/member-invitations/${memberId}/accept`, { invitePassword });
  return response.data;
}

export async function rejectMemberInvitation(memberId) {
  await api.post(`/member-invitations/${memberId}/reject`);
}

export async function updateProjectMemberRole(projectId, memberId, role) {
  const response = await api.patch(`/projects/${projectId}/members/${memberId}/role`, { role });
  return response.data;
}

export async function removeProjectMember(projectId, memberId) {
  await api.delete(`/projects/${projectId}/members/${memberId}`);
}
