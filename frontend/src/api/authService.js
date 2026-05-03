import apiClient from './apiClient';

export const loginUser = async (phoneNumber, password) => {
  const response = await apiClient.post('/users/login', { phoneNumber, password });
  return response.data;
};

// Optionally add registerUser here if needed for UI
