import apiClient from './apiClient';

export const getEmployeesByLocation = async (location) => {
  const response = await apiClient.get('/users/employees', { params: { location } });
  return response.data.employees;
};

export const getMe = async () => {
  const response = await apiClient.get('/users/me');
  return response.data.user;
};

export const changePassword = async (currentPassword, newPassword) => {
  const response = await apiClient.patch('/users/password', { currentPassword, newPassword });
  return response.data;
};
