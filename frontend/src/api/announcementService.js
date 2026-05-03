import apiClient from './apiClient';

export const getAnnouncements = async () => {
  const response = await apiClient.get('/announcements');
  return response.data.announcements;
};

export const postAnnouncement = async ({ title, body, scope }) => {
  const response = await apiClient.post('/announcements', { title, body, scope });
  return response.data;
};
