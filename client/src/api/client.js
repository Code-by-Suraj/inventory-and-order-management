import axios from 'axios';
import { mockRequest } from './mockApi';

const IS_DEMO = import.meta.env.VITE_DEMO_MODE === 'true';

const axiosClient = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('sp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const api = IS_DEMO
  ? {
      get: (url, config) => mockRequest('get', url, undefined, config),
      post: (url, data, config) => mockRequest('post', url, data, config),
      put: (url, data, config) => mockRequest('put', url, data, config),
      patch: (url, data, config) => mockRequest('patch', url, data, config),
      delete: (url, config) => mockRequest('delete', url, undefined, config),
    }
  : axiosClient;

export default api;
