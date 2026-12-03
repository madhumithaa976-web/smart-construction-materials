import axios from 'axios';
export const API_ORIGIN = 'http://localhost:5000';
const api = axios.create({ baseURL: `${API_ORIGIN}/api` });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export const imgUrl = (url) => url?.startsWith('/uploads') ? API_ORIGIN + url : url || 'https://via.placeholder.com/300';
export default api;