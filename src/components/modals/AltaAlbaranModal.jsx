import { useState } from 'react';
import Modal from '../Modal';
import Badge from '../Badge';
import { albaranesApi } from '../../api/albaranes';
import { FORMATO_ALBARAN, MENSAJE_FORMATO } from '../../utils/albaranes';

export default function AltaAlbaranModal({ cliente, onClose, onSuccess }) {
  const lotesAbiertos = cliente.lotesAbiertos || [];
  const necesitaSeleccion = lotesAbiertos.length > 1;

  const [numero, setNumero] = useState('');
  const [nota, setNota] = useState('');
  const [seleccionados, setSeleccionados] = useState(
    lotesAbiertos.length === 1 ? [lotesAbiertos[0].id] : []
  );
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  function toggleLote(id) {
    setSeleccionados((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!FORMATO_ALBARAN.test(numero.trim())) {
      setError(MENSAJE_FORMATO);
      return;
    }
    if (necesitaSeleccion && seleccionados.length === 0) {
      setError('Selecciona a que lote o lotes corresponde este albaran');
      return;
    }
    setGuardando(true);
    setError('');
    try {
      await albaranesApi.crear({
        cliente_id: cliente.id,
        numero: numero.trim(),
        lote_ids: seleccionados.length ? seleccionados : undefined,
        nota: nota || undefined,
      });
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal titulo="Nuevo albaran" onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="text-secondary" style={{ fontSize: 13 }}>{cliente.nombre}</div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Numero de albaran</span>
          <input autoFocus required value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Ej. 40/0001" />
          <span className="text-tertiary" style={{ fontSize: 12 }}>Serie, barra y número, como en el ERP.</span>
        </label>

        {necesitaSeleccion && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="text-secondary" style={{ fontSize: 13 }}>Asignar a lote(s) abiertos</span>
            {lotesAbiertos.map((lote) => (
              <label key={lote.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
                <input type="checkbox" checked={seleccionados.includes(lote.id)} onChange={() => toggleLote(lote.id)} style={{ width: 'auto' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 500, fontSize: 14 }}>Lote {lote.id}</span>
                    {lote.grupo && <Badge tono="teal">{lote.grupo}</Badge>}
                  </div>
                  <span className="text-secondary" style={{ fontSize: 12 }}>{lote.num_albaranes} albaranes</span>
                </div>
              </label>
            ))}
            <span className="text-tertiary" style={{ fontSize: 12 }}>
              Marca varios si el contenido del albaran corresponde a mas de un grupo.
            </span>
          </div>
        )}

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Nota (opcional)</span>
          <textarea rows={2} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Observacion sobre este albaran..." />
        </label>

        {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar albaran'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
