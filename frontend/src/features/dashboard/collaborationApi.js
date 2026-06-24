import { api } from '../../lib/api';

export async function getProjectDocuments(projectId) {
  const response = await api.get(`/projects/${projectId}/documents`);
  return response.data;
}

export async function createProjectDocument(projectId, { content, parentId, pinned, sortOrder, taskId, title, type }) {
  const response = await api.post(`/projects/${projectId}/documents`, {
    content,
    parentId,
    pinned,
    sortOrder,
    taskId,
    title,
    type,
  });
  return response.data;
}

export async function updateProjectDocument(projectId, documentId, { content, parentId, pinned, sortOrder, taskId, title, type }) {
  const response = await api.put(`/projects/${projectId}/documents/${documentId}`, {
    content,
    parentId,
    pinned,
    sortOrder,
    taskId,
    title,
    type,
  });
  return response.data;
}

export async function deleteProjectDocument(projectId, documentId) {
  await api.delete(`/projects/${projectId}/documents/${documentId}`);
}

export async function getProjectMessages(projectId, memberUserId) {
  const response = await api.get(`/projects/${projectId}/messages/${memberUserId}`);
  return response.data;
}

export async function createProjectMessage(projectId, { content, recipientUserId }) {
  const response = await api.post(`/projects/${projectId}/messages`, { content, recipientUserId });
  return response.data;
}

export async function createProjectMessageImageUploadUrl(projectId, { contentType, fileName, recipientUserId, size }) {
  const response = await api.post(`/projects/${projectId}/messages/image-upload-url`, {
    contentType,
    fileName,
    recipientUserId,
    size,
  });
  return response.data;
}

export async function uploadProjectMessageImage(uploadUrl, file, contentType) {
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': contentType,
    },
    body: file,
  });
  if (!response.ok) {
    throw new Error('S3 이미지 업로드에 실패했습니다.');
  }
}

export async function createProjectImageMessage(projectId, {
  contentType,
  fileName,
  objectKey,
  recipientUserId,
  size,
}) {
  const response = await api.post(`/projects/${projectId}/messages/images`, {
    contentType,
    fileName,
    objectKey,
    recipientUserId,
    size,
  });
  return response.data;
}

export async function getProjectMessageAttachmentUrl(projectId, messageId) {
  const response = await api.get(`/projects/${projectId}/messages/${messageId}/attachment-url`);
  return response.data;
}

export async function deleteProjectMessage(projectId, messageId) {
  await api.delete(`/projects/${projectId}/messages/${messageId}`);
}

export async function getProjectActivities(projectId) {
  const response = await api.get(`/projects/${projectId}/activities`);
  return response.data;
}
