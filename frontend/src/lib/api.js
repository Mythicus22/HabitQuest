const trimTrailingSlash = (value) => value?.replace(/\/$/, '');

export const API_BASE_URL = trimTrailingSlash(import.meta.env.VITE_API_URL) || 'http://localhost:3000';
export const SOCKET_URL = trimTrailingSlash(import.meta.env.VITE_SOCKET_URL) || API_BASE_URL;

export const apiUrl = (path) => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

export const authHeaders = (token, extraHeaders = {}) => ({
  ...extraHeaders,
  Authorization: `Bearer ${token}`,
});
