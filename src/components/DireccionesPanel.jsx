import { useState } from 'react';
import { Plus, MapPin, Star, Pencil, Trash2 } from 'lucide-react';
import Badge from './Badge';
import DireccionModal from './modals/DireccionModal';
import { direccionesApi } from '../api/direcciones';
import { textoDireccion } from '../utils/direcciones';

// Direcciones de entrega de un cliente en la campaña elegida: ver, añadir, editar, hacer principal y borrar.
// Se usa en la ficha del cliente y en Administración → Clientes.
export default function DireccionesPanel({ clienteId, direcciones, puedeModificar, onCambio, titulo = true }) {
  const [editando, setEditando] = useState(null); // null | { direccion? }

  async function accion(fn) {
    try {
      await fn();
      onCambio();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: titulo ? 'space-between' : 'flex-end', marginBottom: 10 }}>
        {titulo && <h2>Direcciones de entrega</h2>}
        {puedeModificar && (
          <button onClick={() => setEditando({})} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Plus size={15} /> Añadir dirección
          </button>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {direcciones.length === 0 && (
          <div className="text-secondary" style={{ fontSize: 13 }}>No tiene direcciones en esta campaña.</div>
        )}
        {direcciones.map((d) => (
          <div key={d.id} className="card" style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={15} className="text-tertiary" />
                <span style={{ fontWeight: 500, fontSize: 14 }}>{d.nombre || (d.principal ? 'Dirección principal' : 'Dirección')}</span>
                {d.principal ? <Badge tono="green" icon={Star}>Principal</Badge> : null}
              </div>
              <span className="text-secondary" style={{ fontSize: 13, paddingLeft: 23 }}>{textoDireccion(d)}</span>
            </div>
            {puedeModificar && (
              <div style={{ display: 'flex', gap: 6 }}>
                {!d.principal && (
                  <button onClick={() => accion(() => direccionesApi.hacerPrincipal(d.id))}>Hacer principal</button>
                )}
                <button onClick={() => setEditando({ direccion: d })} title="Editar" aria-label="Editar dirección"><Pencil size={14} /></button>
                {!d.principal && (
                  <button
                    className="danger"
                    title="Eliminar"
                    aria-label="Eliminar dirección"
                    onClick={() => {
                      if (window.confirm(`¿Eliminar la dirección «${d.nombre || textoDireccion(d)}»?`)) {
                        accion(() => direccionesApi.eliminar(d.id));
                      }
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {editando && (
        <DireccionModal
          cliente={{ id: clienteId }}
          direccion={editando.direccion}
          onClose={() => setEditando(null)}
          onSuccess={() => { setEditando(null); onCambio(); }}
        />
      )}
    </div>
  );
}
