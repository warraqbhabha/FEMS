import apiClient from './apiClient';

export const logCheckIn = async (data) => {
  const response = await apiClient.post('/attendance/check-in', data);
  return response.data;
};

export const logCheckOut = async (employeeId) => {
  const response = await apiClient.patch(`/attendance/${employeeId}/check-out`);
  return response.data;
};

export const getSiteAttendance = async ({ location, date } = {}) => {
  const params = {};
  if (location) params.location = location;
  if (date) params.date = date;
  const response = await apiClient.get('/attendance/site', { params });
  return response.data.records;
};

export const getMyToday = async () => {
  const response = await apiClient.get('/attendance/me/today');
  return response.data.record;
};

export const getMyHistory = async (days = 30) => {
  const response = await apiClient.get('/attendance/me/history', { params: { days } });
  return response.data.records;
};

export const getEmployeeHistory = async (employeeId, days = 30) => {
  const response = await apiClient.get(`/attendance/employee/${employeeId}/history`, { params: { days } });
  return response.data.records;
};
