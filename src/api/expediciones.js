import { api } from './client';

export const expedicionesApi = {
  crear: (datos) => api.post('/api/expediciones', datos),
  obtener: (id) => api.get(`/api/expediciones/${id}`),
  marcarEnviada: (id, datos) => api.patch(`/api/expediciones/${id}/marcar-enviada`, datos),
  eliminar: (id) => api.delete(`/api/expediciones/${id}`),
  etiquetasUrl: (id) => `/api/etiquetas/expedicion/${id}`,
  justificanteUrl: (id) => `/api/expediciones/${id}/justificante`,
  guardarObservacionJustificante: (id, observacion) => api.patch(`/api/expediciones/${id}/observacion-justificante`, { observacion }),
  // Edición de expediciones
  reabrir: (id) => api.patch(`/api/expediciones/${id}/reabrir`, {}),
  cerrar: (id) => api.patch(`/api/expediciones/${id}/cerrar`, {}),
  anadirLotes: (id, lote_ids) => api.post(`/api/expediciones/${id}/anadir-lotes`, { lote_ids }),
  quitarLote: (id, lote_id) => api.delete(`/api/expediciones/${id}/lote/${lote_id}`),
  direcciones: (id) => api.get(`/api/expediciones/${id}/direcciones`),
  cambiarDireccion: (id, direccion_entrega_id) => api.patch(`/api/expediciones/${id}/direccion`, { direccion_entrega_id }),
  cambiarAgencia: (id, agencia_id) => api.patch(`/api/expediciones/${id}/cambiar-agencia`, { agencia_id }),
};
