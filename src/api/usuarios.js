import { api } from './client';

export const usuariosApi = {
  listar: () => api.get('/api/usuarios'),
  crear: (datos) => api.post('/api/usuarios', datos),
  editar: (id, datos) => api.patch(`/api/usuarios/${id}`, datos),
  resetPassword: (id, password) => api.post(`/api/usuarios/${id}/reset-password`, { password }),
};
