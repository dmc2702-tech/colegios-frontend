import { useState } from 'react';
import Modal from '../Modal';
import { clientesApi } from '../../api/clientes';

const CAMPOS_VACIOS = {
  nombre: '', tipo: 'colegio', codigo_cliente: '', contacto_nombre: '', telefono: '', email: '',
  direccion_calle: '', codigo_postal: '', poblacion: '', provincia: '',
  ubicacion_almacen: '', calendario_notas: '', fecha_limite: '', especificaciones: '',
};

// Solo se mandan los campos que han cambiado: así, cambiar el nombre de un cliente que no tiene
// ficha en la campaña no le crea una. Con «confirmar», la ficha queda revisada (deja de estar pendiente).
function inicial(cliente) {
  const d = { ...CAMPOS_VACIOS };
  if (cliente) for (const k of Object.keys(CAMPOS_VACIOS)) d[k] = cliente[k] ?? '';
  return d;
}

export default function ClienteFormModal({ cliente, campanaNombre, confirmar = false, onClose, onSuccess }) {
  const [original] = useState(() => inicial(cliente));
  const [datos, setDatos] = useState(original);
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
      if (cliente) {
        const cambios = {};
        for (const k of Object.keys(CAMPOS_VACIOS)) if (datos[k] !== original[k]) cambios[k] = datos[k];
        if (confirmar) cambios.ficha_estado = 'confirmada';
        if (Object.keys(cambios).length) await clientesApi.editar(cliente.id, cambios);
      } else {
        await clientesApi.crear(datos);
      }
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal titulo={cliente ? (confirmar ? 'Revisar ficha' : 'Editar cliente') : 'Nuevo cliente'} onClose={onClose} width={480}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {cliente && campanaNombre && (
          <div className="text-secondary" style={{ fontSize: 13 }}>
            Nombre y tipo valen para todos los años. El resto de datos son de la ficha de la campaña {campanaNombre}
            {cliente.tiene_ficha === false ? ' (se creará al guardar si cambias alguno)' : ''}.
          </div>
        )}
        {confirmar && (
          <div className="aviso">
            Esta ficha se copió de otro año. Revisa los datos, sobre todo la fecha límite y la ubicación en almacén.
          </div>
        )}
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

        <Campo label="Direccion principal (calle y numero)">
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
          <button type="submit" className="primary" disabled={guardando}>{guardando ? 'Guardando...' : confirmar ? 'Guardar y confirmar' : 'Guardar'}</button>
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
