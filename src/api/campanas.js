import { api } from './client';

export const campanasApi = {
  listar: () => api.get('/api/campanas'),
};
