import { api } from './client';

export const paletsApi = {
  obtenerPorExpedicion: (expedicion_id) => api.get(`/api/palets/expedicion/${expedicion_id}`),
  crear: (datos) => api.post('/api/palets', datos),
  actualizar: (id, datos) => api.patch(`/api/palets/${id}`, datos),
  eliminar: (id) => api.delete(`/api/palets/${id}`),
  asignarLote: (datos) => api.post('/api/palets/asignar-lote', datos),
  quitarLote: (palet_id, lote_id) => api.delete(`/api/palets/${palet_id}/lote/${lote_id}`),
  generarSugeridos: (datos) => api.post('/api/palets/generar-sugeridos', datos),
};
