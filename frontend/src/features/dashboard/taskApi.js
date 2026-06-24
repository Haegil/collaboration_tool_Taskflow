import { api } from '../../lib/api';

export async function getProjectTasks(projectId) {
  const response = await api.get(`/projects/${projectId}/tasks`);
  return response.data;
}

export async function createTask(projectId, { completedDate, description, dueDate, startDate, status, title }) {
  const response = await api.post(`/projects/${projectId}/tasks`, { completedDate, description, dueDate, startDate, status, title });
  return response.data;
}

export async function updateTask(id, { completedDate, description, dueDate, startDate, title }) {
  const response = await api.put(`/tasks/${id}`, { completedDate, description, dueDate, startDate, title });
  return response.data;
}

export async function deleteTask(id) {
  await api.delete(`/tasks/${id}`);
}

export async function reorderProjectTasks(projectId, columns) {
  const response = await api.patch(`/projects/${projectId}/tasks/reorder`, { columns });
  return response.data;
}
