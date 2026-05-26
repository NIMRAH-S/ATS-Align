import axios from 'axios';

// Create an Axios instance
const api = axios.create({
  baseURL: '/api', // Using proxy from vite or relative path in production
});

// Request interceptor to add the JWT token to headers
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
