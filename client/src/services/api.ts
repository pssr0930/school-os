import axios from 'axios';
import { inPreview } from '../demo/session';
import { currentPortal, forgetSession, sessionHeaders } from './session';

const api = inPreview ? axios.create({
  // Never consult token storage or fall back to a network adapter in preview.
  adapter: async config => (await import('../demo/api')).respond(config)
}) : axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

if (!inPreview) api.interceptors.request.use((config) => {
  const portal = currentPortal();
  if (portal && config.url !== '/auth/login' && !config.headers['X-Vidyut-Portal'] && !config.headers.Authorization) {
    Object.assign(config.headers, sessionHeaders(portal));
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const portal = currentPortal();
    if (!inPreview && portal && error.response?.status === 401 && error.config?.url !== '/auth/login') {
      forgetSession(portal);
      window.location.replace('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
