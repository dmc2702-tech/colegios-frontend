import { api } from './client';

export const reclamacionesApi = {
  buscar: (numeros) => api.get('/api/reclamaciones', { numeros: numeros.join(',') }),
};
