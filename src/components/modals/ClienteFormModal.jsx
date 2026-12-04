import { useState } from 'react';
import Modal from '../Modal';
import { clientesApi } from '../../api/clientes';

const CAMPOS_VACIOS = {
  nombre: '', tipo: 'colegio', codigo_cliente: '', contacto_nombre: '', telefono: '', email: '',
  direccion_calle: '', codigo_postal: '', poblacion: '', provincia: '',
  ubicacion_almacen: '', calendario_notas: '', fecha_limite: '', especificaciones: '',
};

export default function ClienteFormModal({ cliente, onClose, onSuccess }) {
  const [datos, setDatos] = useState(cliente ? { ...CAMPOS_VACIOS, ...cliente } : CAMPOS_VACIOS);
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
      if (cliente) await clientesApi.editar(cliente.id, datos);
      else await clientesApi.crear(datos);
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal titulo={cliente ? 'Editar cliente' : 'Nuevo cliente'} onClose={onClose} width={480}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <Campo label="Nombre" required style={{ flex: 1 }}>
            <input required value={datos.nombre} onChange={(e) => set('nombre', e.target.value)} />
          </Campo>
          <Campo label="Tipo" style={{ width: 120 }}>
            <select value={datos.tipo} onChange={(e) => set('tipo', e.target.value)}>
              <option value="colegio">Colegio</option>
              <option value="ampa">AMPA</option>
            </select>
          </Campo>
        </div>

        <Campo label="Codigo de cliente (ERP)">
          <input value={datos.codigo_cliente || ''} onChange={(e) => set('codigo_cliente', e.target.value)} />
        </Campo>

        <div style={{ display: 'flex', gap: 10 }}>
          <Campo label="Persona de contacto" style={{ flex: 1 }}>
            <input value={datos.contacto_nombre || ''} onChange={(e) => set('contacto_nombre', e.target.value)} />
          </Campo>
          <Campo label="Telefono" style={{ width: 140 }}>
            <input value={datos.telefono || ''} onChange={(e) => set('telefono', e.target.value)} />
          </Campo>
        </div>

        <Campo label="Email">
          <input type="email" value={datos.email || ''} onChange={(e) => set('email', e.target.value)} />
        </Campo>

        <Campo label="Direccion (calle y numero)">
          <input value={datos.direccion_calle || ''} onChange={(e) => set('direccion_calle', e.target.value)} />
        </Campo>

        <div style={{ display: 'flex', gap: 10 }}>
          <Campo label="Codigo postal" style={{ width: 110 }}>
            <input value={datos.codigo_postal || ''} onChange={(e) => set('codigo_postal', e.target.value)} />
          </Campo>
          <Campo label="Poblacion" style={{ flex: 1 }}>
            <input value={datos.poblacion || ''} onChange={(e) => set('poblacion', e.target.value)} />
          </Campo>
          <Campo label="Provincia" style={{ flex: 1 }}>
            <input value={datos.provincia || ''} onChange={(e) => set('provincia', e.target.value)} />
          </Campo>
        </div>

        <Campo label="Ubicacion en almacen">
          <input value={datos.ubicacion_almacen || ''} onChange={(e) => set('ubicacion_almacen', e.target.value)} placeholder="Ej. pasillo C, balda 4" />
        </Campo>

        <div style={{ display: 'flex', gap: 10 }}>
          <Campo label="Calendario de envios" style={{ flex: 1 }}>
            <input value={datos.calendario_notas || ''} onChange={(e) => set('calendario_notas', e.target.value)} placeholder="Ej. envios hasta 10 jul, retoma 1 sep" />
          </Campo>
          <Campo label="Fecha limite" style={{ width: 160 }}>
            <input type="date" value={datos.fecha_limite || ''} onChange={(e) => set('fecha_limite', e.target.value)} />
          </Campo>
        </div>

        <Campo label="Especificaciones">
          <textarea rows={2} value={datos.especificaciones || ''} onChange={(e) => set('especificaciones', e.target.value)} placeholder="Particularidades de este cliente..." />
        </Campo>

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
