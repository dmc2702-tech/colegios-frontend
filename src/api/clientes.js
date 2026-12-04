import { api } from './client';

export const clientesApi = {
  listar: (params) => api.get('/api/clientes', params),
  obtener: (id) => api.get(`/api/clientes/${id}`),
  crear: (datos) => api.post('/api/clientes', datos),
  editar: (id, datos) => api.patch(`/api/clientes/${id}`, datos),
  darDeBaja: (id) => api.delete(`/api/clientes/${id}`),
  historial: (id) => api.get(`/api/clientes/${id}/historial`),
};
