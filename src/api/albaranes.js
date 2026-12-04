import { api } from './client';

export const albaranesApi = {
  crear: (datos) => api.post('/api/albaranes', datos),
  obtener: (id) => api.get(`/api/albaranes/${id}`),
  editar: (id, datos) => api.patch(`/api/albaranes/${id}`, datos),
  eliminar: (id) => api.delete(`/api/albaranes/${id}`),
};
