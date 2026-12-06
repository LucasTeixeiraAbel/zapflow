import axios from 'axios';

export const api = axios.create({ baseURL: '/api' });

// Interceptor para redirecionar em caso de 401 não autenticado
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined' && error.response?.status === 401) {
        if (
          error.config?.url !== '/auth/me' &&
          !window.location.pathname.includes('/login')
        ) {
        sessionStorage.removeItem('zapflow_user');
        sessionStorage.removeItem('zapflow_tenant');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);
