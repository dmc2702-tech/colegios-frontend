import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { campanasApi } from '../api/campanas';
import { setCampanaPeticiones } from '../api/client';

const CampanaContext = createContext(null);
const CLAVE = 'colegios_campana';

// Guarda la campaña elegida (solo en esta pestaña) y la manda en cada petición.
export function CampanaProvider({ children }) {
  const [campanas, setCampanas] = useState([]);
  const [actualId, setActualId] = useState(null);
  const [campanaId, setCampanaIdState] = useState(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      const data = await campanasApi.listar();
      setCampanas(data.campanas);
      setActualId(data.actual_id);
      const guardada = Number(sessionStorage.getItem(CLAVE));
      const elegida = data.campanas.some((c) => c.id === guardada) ? guardada : data.actual_id;
      setCampanaPeticiones(elegida);
      setCampanaIdState(elegida);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const setCampanaId = useCallback((id) => {
    const n = Number(id);
    sessionStorage.setItem(CLAVE, String(n));
    setCampanaPeticiones(n);
    setCampanaIdState(n);
  }, []);

  if (error) return <div style={{ padding: 28, color: 'var(--color-danger-text)' }}>No se han podido cargar las campañas: {error}</div>;
  if (!campanaId) return <div style={{ padding: 28 }} className="text-secondary">Cargando...</div>;

  const campana = campanas.find((c) => c.id === campanaId);
  const value = {
    campanas,
    campanaId,
    campana,
    actualId,
    esActual: campanaId === actualId,
    setCampanaId,
    recargar: cargar,
  };
  return <CampanaContext.Provider value={value}>{children}</CampanaContext.Provider>;
}

export function useCampana() {
  const ctx = useContext(CampanaContext);
  if (!ctx) throw new Error('useCampana debe usarse dentro de CampanaProvider');
  return ctx;
}
