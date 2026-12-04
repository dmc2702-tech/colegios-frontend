import { useState } from 'react';
import Modal from '../Modal';
import { lotesApi } from '../../api/lotes';

export default function AbrirLoteModal({ cliente, onClose, onSuccess }) {
  const [grupo, setGrupo] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await lotesApi.abrir({ cliente_id: cliente.id, grupo: grupo || undefined });
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal titulo="Abrir nuevo lote" onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="text-secondary" style={{ fontSize: 13 }}>{cliente.nombre}</div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Grupo (opcional)</span>
          <input autoFocus value={grupo} onChange={(e) => setGrupo(e.target.value)} placeholder="Ej. Infantil, Primaria, Bachillerato..." />
          <span className="text-tertiary" style={{ fontSize: 12 }}>
            Usalo solo si este cliente divide sus pedidos por curso o ciclo. Dejalo en blanco para un lote normal.
          </span>
        </label>

        {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary" disabled={guardando}>
            {guardando ? 'Abriendo...' : 'Abrir lote'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
