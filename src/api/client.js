const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002';

// Campaña elegida en la pantalla: se manda como campana_id en las peticiones que dependen de ella.
let campanaPeticiones = null;
export function setCampanaPeticiones(id) {
  campanaPeticiones = id;
}

// Estas buscan en todas las campañas o no dependen de ninguna.
const SIN_CAMPANA = ['/api/reclamaciones', '/api/albaranes/buscar', '/api/campanas', '/api/borrado', '/api/usuarios', '/api/agencias', '/api/auth'];

function conCampana(path, method, params) {
  if (!campanaPeticiones) return params;
  if (SIN_CAMPANA.some((p) => path.startsWith(p))) return params;
  if (method === 'POST' && path === '/api/clientes') return params; // un cliente nuevo va a la campaña actual
  if (params && params.campana_id !== undefined) return params;
  return { ...(params || {}), campana_id: campanaPeticiones };
}

function getToken() {
  return localStorage.getItem('colegios_token');
}

async function request(path, { method = 'GET', body, params } = {}) {
  let url = `${API_URL}${path}`;
  params = conCampana(path, method, params);

  if (params) {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    if (query) url += `?${query}`;
  }

  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && token) {
    localStorage.removeItem('colegios_token');
    localStorage.removeItem('colegios_usuario');
    window.location.href = 'https://danimercadal.info';
    throw new Error('Sesion caducada');
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const mensaje = (data && data.error) || 'Ha ocurrido un error inesperado';
    throw new Error(mensaje);
  }

  return data;
}

export const api = {
  get: (path, params) => request(path, { method: 'GET', params }),
  post: (path, body) => request(path, { method: 'POST', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path, body) => request(path, { method: 'DELETE', body }),

  // Descarga un PDF (las etiquetas necesitan el token en la cabecera, no como query param)
  abrirPdf: async (path) => {
    const headers = {};
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${path}`, { headers });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'No se ha podido generar el PDF');
    }
    const blob = await res.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    window.open(blobUrl, '_blank');
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 30000);
  },
};

export { API_URL };
