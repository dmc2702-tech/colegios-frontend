import { api } from './client';

export const authApi = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
};
