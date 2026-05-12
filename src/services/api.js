import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
};

export const pollAPI = {
  createPoll: (data) => api.post('/polls', data),
  getMyPolls: () => api.get('/polls'),
  getPollById: (id) => api.get(`/polls/${id}`),
  getPollByToken: (token) => api.get(`/polls/share/${token}`),
  submitResponse: (token, data) => api.post(`/polls/share/${token}/respond`, data),
  getAnalytics: (id) => api.get(`/polls/${id}/analytics`),
  publishPoll: (id) => api.put(`/polls/${id}/publish`),
  getResults: (token) => api.get(`/polls/share/${token}/results`),
  deletePoll: (id) => api.delete(`/polls/${id}`),
};

export default api;
