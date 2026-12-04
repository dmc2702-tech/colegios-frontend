import { useEffect, useState } from 'react';
import Modal from '../Modal';
import Badge from '../Badge';
import { lotesApi } from '../../api/lotes';
import { api } from '../../api/client';

export default function CerrarLoteModal({ lote, cliente, onClose, onSuccess }) {
  const [detalle, setDetalle] = useState(null);
  const [bultos, setBultos] = useState('');
  const [observacion, setObservacion] = useState('');
  const [imprimir, setImprimir] = useState(false);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    lotesApi.obtener(lote.id).then(setDetalle).catch((err) => setError(err.message));
  }, [lote.id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await lotesApi.cerrar(lote.id, { bultos: Number(bultos), observacion: observacion || undefined });
      if (imprimir) {
        await api.abrirPdf(lotesApi.etiquetasUrl(lote.id));
      }
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal titulo={<>Cerrar lote {lote.id}{lote.grupo && <Badge tono="teal" >{lote.grupo}</Badge>}</>} onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="text-secondary" style={{ fontSize: 13 }}>{cliente.nombre}</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>
            Albaranes incluidos {detalle ? `(${detalle.albaranes.length})` : ''}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {detalle?.albaranes.map((a) => (
              <Badge key={a.id} tono="gray">Albaran {a.numero}</Badge>
            ))}
            {!detalle && <span className="text-tertiary" style={{ fontSize: 13 }}>Cargando...</span>}
          </div>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Numero de bultos</span>
          <input type="number" min="1" required autoFocus value={bultos} onChange={(e) => setBultos(e.target.value)} style={{ width: 120 }} placeholder="Ej. 5" />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Observacion (opcional)</span>
          <textarea rows={2} value={observacion} onChange={(e) => setObservacion(e.target.value)} placeholder="Ej. faltaba confirmar 1 caja..." />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
          <input type="checkbox" checked={imprimir} onChange={(e) => setImprimir(e.target.checked)} style={{ width: 'auto' }} />
          <div>
            <div style={{ fontWeight: 500, fontSize: 14 }}>Generar e imprimir etiquetas ahora</div>
            <div className="text-secondary" style={{ fontSize: 12 }}>Formato A6, una etiqueta por bulto</div>
          </div>
        </label>

        <div className="text-tertiary" style={{ fontSize: 12 }}>
          Una vez cerrado, no podras anadir mas albaranes a este lote salvo excepcion del administrador.
        </div>

        {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary" disabled={guardando}>
            {guardando ? 'Cerrando...' : 'Cerrar lote'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
