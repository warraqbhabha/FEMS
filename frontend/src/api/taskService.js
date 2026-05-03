import apiClient from './apiClient';

export const getMyTasks = async () => {
  const response = await apiClient.get('/tasks/my-tasks');
  return response.data.tasks;
};

export const updateTaskStatus = async (taskId, status) => {
  const response = await apiClient.patch(`/tasks/${taskId}/status`, { status });
  return response.data;
};

export const createTask = async (taskData) => {
  const response = await apiClient.post('/tasks', taskData);
  return response.data;
};

export const getSiteTasks = async ({ location, status, category, priority } = {}) => {
  const params = {};
  if (location) params.location = location;
  if (status) params.status = status;
  if (category) params.category = category;
  if (priority) params.priority = priority;
  const response = await apiClient.get('/tasks/site', { params });
  return response.data.tasks;
};

export const editTask = async (taskId, fields) => {
  const response = await apiClient.patch(`/tasks/${taskId}`, fields);
  return response.data;
};

export const deleteTask = async (taskId) => {
  const response = await apiClient.delete(`/tasks/${taskId}`);
  return response.data;
};
