import apiClient from './apiClient';

export const getOwnerDashboard = async (date) => {
  const params = date ? { date } : {};
  const response = await apiClient.get('/reports/dashboard/owner', { params });
  return response.data.summaries;
};

export const getManagerDashboard = async (location, date) => {
  const response = await apiClient.get('/reports/dashboard/manager', { params: { location, date } });
  return response.data.summary;
};

export const getOwnerTrends = async (days = 7) => {
  const response = await apiClient.get('/reports/trends/owner', { params: { days } });
  return response.data.trends;
};

export const getManagerTrends = async (location, days = 7) => {
  const response = await apiClient.get('/reports/trends/manager', { params: { location, days } });
  return response.data.trends;
};

export const getEmployeePerformance = async (employeeId, startDate, endDate) => {
  const response = await apiClient.get(`/reports/employee/${employeeId}`, {
    params: { startDate, endDate }
  });
  return response.data.performance;
};

export const getLeaderboard = async ({ location, days = 30 } = {}) => {
  const params = { days };
  if (location) params.location = location;
  const response = await apiClient.get('/reports/leaderboard', { params });
  return response.data.leaderboard;
};

export const getTaskBreakdown = async ({ location, days = 30 } = {}) => {
  const params = { days };
  if (location) params.location = location;
  const response = await apiClient.get('/reports/task-breakdown', { params });
  return response.data.breakdown;
};

export const getActivity = async ({ location, limit = 20 } = {}) => {
  const params = { limit };
  if (location) params.location = location;
  const response = await apiClient.get('/reports/activity', { params });
  return response.data.activity;
};
