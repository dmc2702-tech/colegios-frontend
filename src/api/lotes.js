import { api } from './client';

export const lotesApi = {
  buscar: (params) => api.get('/api/lotes', params),
  abrir: (datos) => api.post('/api/lotes', datos),
  obtener: (id) => api.get(`/api/lotes/${id}`),
  cerrar: (id, datos) => api.patch(`/api/lotes/${id}/cerrar`, datos),
  reabrir: (id, observacion) => api.patch(`/api/lotes/${id}/reabrir`, { observacion }),
  moverExpedicion: (id, expedicion_id) => api.patch(`/api/lotes/${id}/mover-expedicion`, { expedicion_id }),
  editar: (id, datos) => api.patch(`/api/lotes/${id}`, datos),
  eliminar: (id) => api.delete(`/api/lotes/${id}`),
  etiquetasUrl: (id) => `/api/etiquetas/lote/${id}`,
  guardarObservacionEtiquetas: (id, observacion) => api.patch(`/api/lotes/${id}/observacion-etiquetas`, { observacion }),
};
