import { api } from './client';

export const agenciasApi = {
  listar: () => api.get('/api/agencias'),
  crear: (datos) => api.post('/api/agencias', datos),
  editar: (id, datos) => api.patch(`/api/agencias/${id}`, datos),
};
