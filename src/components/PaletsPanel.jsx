import { useState, useEffect } from 'react';
import { Trash2, Plus, Zap } from 'lucide-react';
import { paletsApi } from '../api/palets';
import Badge from './Badge';
import Modal from './Modal';

export default function PaletsPanel({ expedicion, onActualizar }) {
  const [palets, setPatets] = useState([]);
  const [capacidad, setCapacidad] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [modalNuevoPalet, setModalNuevoPalet] = useState(false);

  useEffect(() => {
    cargar();
  }, [expedicion.id]);

  function cargar() {
    paletsApi.obtenerPorExpedicion(expedicion.id)
      .then(setPatets)
      .catch((err) => setError(err.message));
  }

  async function generarSugeridos() {
    if (!capacidad || capacidad <= 0) {
      setError('Ingresa capacidad válida');
      return;
    }

    setCargando(true);
    setError('');
    try {
      const resultado = await paletsApi.generarSugeridos({
        expedicion_id: expedicion.id,
        capacidad_palet_bultos: Number(capacidad),
      });
      setCapacidad('');
      cargar();
      onActualizar?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  async function eliminarPalet(palet_id) {
    if (!window.confirm('¿Eliminar este palet?')) return;

    try {
      await paletsApi.eliminar(palet_id);
      cargar();
      onActualizar?.();
    } catch (err) {
      setError(err.message);
    }
  }

  const totalBultos = expedicion.bultosTotales || 0;
  const bultosEnPalets = palets.reduce((sum, p) => sum + p.bultos_totales, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label className="text-secondary" style={{ fontSize: 13 }}>Capacidad por palet (bultos)</label>
          <input
            type="number"
            value={capacidad}
            onChange={(e) => setCapacidad(e.target.value)}
            placeholder="Ej: 25"
            style={{ width: 120 }}
            min="1"
          />
        </div>
        <button
          onClick={generarSugeridos}
          disabled={cargando || !capacidad}
          style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--color-primary-bg)', color: 'var(--color-primary-text)', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' }}
        >
          <Zap size={15} /> Generar sugeridos
        </button>
      </div>

      <div className="card" style={{ background: 'var(--color-bg-secondary)', padding: '12px 16px', display: 'flex', gap: 24, flexWrap: 'wrap', border: 'none' }}>
        <div><div className="text-secondary" style={{ fontSize: 12 }}>Palets</div><div style={{ fontWeight: 600 }}>{palets.length}</div></div>
        <div><div className="text-secondary" style={{ fontSize: 12 }}>Bultos totales</div><div style={{ fontWeight: 600 }}>{totalBultos}</div></div>
        <div><div className="text-secondary" style={{ fontSize: 12 }}>Bultos en palets</div><div style={{ fontWeight: 600, color: bultosEnPalets === totalBultos ? 'var(--color-success-text)' : 'var(--color-warning-text)' }}>{bultosEnPalets}</div></div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {palets.length === 0 && (
          <div className="text-tertiary" style={{ fontSize: 13, padding: '16px', textAlign: 'center', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
            No hay palets. Genera sugeridos o crea manualmente.
          </div>
        )}
        {palets.map((palet) => (
          <div key={palet.id} className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
                Palet {palet.numero_palet}
              </div>
              <div className="text-secondary" style={{ fontSize: 12 }}>
                {palet.lotes?.length || 0} lote(s) · {palet.bultos_totales} bultos
                {palet.observaciones && <div style={{ marginTop: 4, fontSize: 11 }}>{palet.observaciones}</div>}
              </div>
            </div>
            <button
              onClick={() => eliminarPalet(palet.id)}
              style={{ padding: '6px 10px', background: 'var(--color-danger-bg)', color: 'var(--color-danger-text)', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <Trash2 size={14} /> Eliminar
            </button>
          </div>
        ))}
      </div>

      {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}
    </div>
  );
}
