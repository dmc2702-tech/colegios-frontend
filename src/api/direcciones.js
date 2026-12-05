import { api } from './client';

// Las direcciones de un cliente son las de su ficha en la campaña elegida.
export const direccionesApi = {
  listar: (clienteId, params) => api.get(`/api/clientes/${clienteId}/direcciones`, params),
  crear: (clienteId, datos) => api.post(`/api/clientes/${clienteId}/direcciones`, datos),
  editar: (id, datos) => api.patch(`/api/direcciones/${id}`, datos),
  hacerPrincipal: (id) => api.patch(`/api/direcciones/${id}`, { principal: true }),
  eliminar: (id) => api.delete(`/api/direcciones/${id}`),
};
