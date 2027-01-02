import axios from 'axios';

export const api = axios.create({

  baseURL: 'http://linkvaultapi.runasp.net/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  let token = localStorage.getItem('token');

  if (!token) {
    try {
      const savedAuth = JSON.parse(localStorage.getItem('linkvault-auth'));
      token = savedAuth?.token || null;
    } catch {
      token = null;
    }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthPage =
      window.location.pathname === '/login' ||
      window.location.pathname === '/register';

    if (status === 401 && !isAuthPage) {
      localStorage.removeItem('linkvault-auth');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);
