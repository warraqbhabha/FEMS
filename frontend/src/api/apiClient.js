import axios from 'axios';

// Base API configuration
const apiClient = axios.create({
  baseURL: '/api', // Adjust this if your backend is hosted on a different domain/port (e.g., 'http://localhost:3000/api')
  headers: {
    'Content-Type': 'application/json'
  }
});

// Compute the caller's UTC offset as a string like "+05:00" / "-08:00".
const tzOffsetString = () => {
  const off = -new Date().getTimezoneOffset(); // minutes east of UTC
  const sign = off >= 0 ? '+' : '-';
  const abs = Math.abs(off);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${sign}${hh}:${mm}`;
};

// Request interceptor to attach JWT token + caller timezone
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Backend uses this to bucket "today" in the user's local time instead of UTC.
    config.headers['X-Timezone-Offset'] = tzOffsetString();
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for global error handling (e.g., auto-logout on 401)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect to login if unauthorized
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
