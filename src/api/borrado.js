import { api } from './client';

// Borrado de administrador: tipo = 'campana' | 'cliente'
export const borradoApi = {
  vistaPrevia: (tipo, id) => api.get(`/api/borrado/${tipo}/${id}`),
  borrar: (tipo, id, confirmacion) => api.delete(`/api/borrado/${tipo}/${id}`, { confirmacion }),
};
