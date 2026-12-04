import { useState } from 'react';
import Modal from '../Modal';

export default function CartelModal({ cliente, onGenerar, onClose }) {
  const [observaciones, setObservaciones] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onGenerar(observaciones);
    onClose();
  }

  return (
    <Modal titulo="Generar cartel" onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card" style={{ background: 'var(--color-bg-secondary)', border: 'none', padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontWeight: 500, fontSize: 14 }}>{cliente.nombre}</span>
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Observaciones (opcional)</span>
          <textarea
            rows={3}
            autoFocus
            placeholder="Ej. Entregar en porteria, avisar antes de llegar..."
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
          />
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary">Generar cartel</button>
        </div>
      </form>
    </Modal>
  );
}
