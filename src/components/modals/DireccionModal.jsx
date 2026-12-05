import { useState } from 'react';
import Modal from '../Modal';
import { direccionesApi } from '../../api/direcciones';

const VACIA = { nombre: '', calle: '', codigo_postal: '', poblacion: '', provincia: '' };

// Añadir (sin «direccion») o editar una dirección de entrega del cliente en la campaña elegida.
export default function DireccionModal({ cliente, direccion, onClose, onSuccess }) {
  const [datos, setDatos] = useState(() => {
    const d = { ...VACIA };
    if (direccion) for (const k of Object.keys(VACIA)) d[k] = direccion[k] ?? '';
    return d;
  });
  const [principal, setPrincipal] = useState(false);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  function set(campo, valor) {
    setDatos((d) => ({ ...d, [campo]: valor }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      if (direccion) await direccionesApi.editar(direccion.id, datos);
      else await direccionesApi.crear(cliente.id, { ...datos, principal });
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal titulo={direccion ? 'Editar dirección' : 'Nueva dirección'} onClose={onClose} width={460}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Campo label="Nombre de la dirección (opcional)">
          <input autoFocus value={datos.nombre} onChange={(e) => set('nombre', e.target.value)} placeholder="Ej. Sede infantil, almacén del AMPA..." />
        </Campo>
        <Campo label="Calle y número">
          <input value={datos.calle} onChange={(e) => set('calle', e.target.value)} />
        </Campo>
        <div style={{ display: 'flex', gap: 10 }}>
          <Campo label="Código postal" style={{ width: 110 }}>
            <input value={datos.codigo_postal} onChange={(e) => set('codigo_postal', e.target.value)} />
          </Campo>
          <Campo label="Población" style={{ flex: 1 }}>
            <input value={datos.poblacion} onChange={(e) => set('poblacion', e.target.value)} />
          </Campo>
          <Campo label="Provincia" style={{ flex: 1 }}>
            <input value={datos.provincia} onChange={(e) => set('provincia', e.target.value)} />
          </Campo>
        </div>
        {!direccion && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={principal} onChange={(e) => setPrincipal(e.target.checked)} />
            Que sea la dirección principal
          </label>
        )}

        {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}

function Campo({ label, children, style }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4, ...style }}>
      <span className="text-secondary" style={{ fontSize: 13 }}>{label}</span>
      {children}
    </label>
  );
}
