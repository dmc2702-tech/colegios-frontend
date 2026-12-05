import { useState } from 'react';
import Modal from '../Modal';
import { albaranesApi } from '../../api/albaranes';
import { FORMATO_ALBARAN, MENSAJE_FORMATO } from '../../utils/albaranes';

export default function EditarAlbaranModal({ albaran, loteActualId, onClose, onSuccess }) {
  const [numero, setNumero] = useState(albaran.numero);
  const [nota, setNota] = useState(albaran.nota || '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    // Los albaranes antiguos sin serie se pueden dejar como están; si se cambia el número, con serie.
    const cambiaNumero = numero.trim() !== albaran.numero;
    if (cambiaNumero && !FORMATO_ALBARAN.test(numero.trim())) {
      setError(MENSAJE_FORMATO);
      return;
    }
    setGuardando(true);
    setError('');
    try {
      await albaranesApi.editar(albaran.id, cambiaNumero ? { numero: numero.trim(), nota } : { nota });
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function handleQuitarDelLote() {
    if (!window.confirm(`¿Quitar el albaran ${albaran.numero} de este lote? Seguira existiendo en sus otros lotes.`)) return;
    setGuardando(true);
    setError('');
    try {
      await albaranesApi.editar(albaran.id, { quitar_de_lote: loteActualId });
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal titulo="Editar albaran" onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Numero de albaran</span>
          <input autoFocus required value={numero} onChange={(e) => setNumero(e.target.value)} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Nota (opcional)</span>
          <textarea rows={2} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Observacion sobre este albaran..." />
        </label>

        {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          {albaran.num_lotes > 1 ? (
            <button type="button" className="danger" onClick={handleQuitarDelLote} disabled={guardando}>
              Quitar de este lote
            </button>
          ) : <span />}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={onClose}>Cancelar</button>
            <button type="submit" className="primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
