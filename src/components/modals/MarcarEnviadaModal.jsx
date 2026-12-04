import { useState } from 'react';
import Modal from '../Modal';
import { expedicionesApi } from '../../api/expediciones';

export default function MarcarEnviadaModal({ expedicion, onClose, onSuccess }) {
  const [fechaEnvio, setFechaEnvio] = useState(new Date().toISOString().slice(0, 10));
  const [numSeguimiento, setNumSeguimiento] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await expedicionesApi.marcarEnviada(expedicion.id, {
        fecha_envio: fechaEnvio,
        num_seguimiento: numSeguimiento || undefined,
      });
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal titulo="Marcar como enviada" onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card" style={{ background: 'var(--color-bg-secondary)', border: 'none', padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontWeight: 500, fontSize: 14 }}>Expedicion {expedicion.id}</span>
          <span className="text-secondary" style={{ fontSize: 12 }}>{expedicion.agencia_nombre} · {expedicion.bultosTotales} bultos</span>
          <span className="text-secondary" style={{ fontSize: 12 }}>{expedicion.clientes?.join(' + ')}</span>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Fecha real de envio</span>
          <input type="date" required autoFocus value={fechaEnvio} onChange={(e) => setFechaEnvio(e.target.value)} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Numero de seguimiento (opcional)</span>
          <input value={numSeguimiento} onChange={(e) => setNumSeguimiento(e.target.value)} placeholder="Ej. 1Z999AA1" />
        </label>

        {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Marcar como enviada'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
