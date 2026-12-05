import { useState } from 'react';
import Modal from '../Modal';
import { textoDireccion } from '../../utils/direcciones';

function formatearFecha(date) {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export default function DevolucionModal({ cliente, onClose }) {
  const [email, setEmail] = useState(cliente.email || '');
  const [bultos, setBultos] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [texto, setTexto] = useState(null);
  const [copiado, setCopiado] = useState(false);
  // Por defecto, la dirección principal de la ficha de esta campaña; se puede elegir otra.
  const direcciones = cliente.direcciones || [];
  const [direccionId, setDireccionId] = useState(
    () => (direcciones.find((d) => d.principal) || direcciones[0])?.id ?? null
  );
  const dir = direcciones.find((d) => d.id === direccionId) || {
    calle: cliente.direccion_calle, poblacion: cliente.poblacion, codigo_postal: cliente.codigo_postal, provincia: cliente.provincia,
  };

  function generar(e) {
    e.preventDefault();
    const lineas = [
      `CODIGO CLIENTE: ${cliente.codigo_cliente || ''}`,
      `NOMBRE: ${cliente.nombre || ''}`,
      `DIRECCIÓN: ${dir.calle || ''}`,
      `POBLACION: ${dir.poblacion || ''}`,
      `CÓDIGO POSTAL: ${dir.codigo_postal || ''}`,
      `PROVINCIA: ${dir.provincia || ''}`,
      `TELÉFONO: ${cliente.telefono || ''}`,
      `PERSONA DE CONTACTO: ${cliente.contacto_nombre || ''}`,
      `FECHA: ${formatearFecha(new Date())}`,
      `EMAIL ENVÍO ETIQUETAS: ${email}`,
      `BULTOS: ${bultos}`,
      `OBSERVACIONES: ${observaciones}`,
    ];
    setTexto(lineas.join('\n'));
    setCopiado(false);
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  if (texto) {
    return (
      <Modal titulo="Devolución generada" onClose={onClose}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <textarea
            readOnly
            value={texto}
            rows={12}
            onFocus={(e) => e.target.select()}
            style={{ fontFamily: 'monospace', fontSize: 13, width: '100%', resize: 'vertical' }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" onClick={() => setTexto(null)}>Volver</button>
            <button type="button" className="primary" onClick={copiar}>
              {copiado ? 'Copiado ✓' : 'Copiar al portapapeles'}
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal titulo="Generar devolución" onClose={onClose}>
      <form onSubmit={generar} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card" style={{ background: 'var(--color-bg-secondary)', border: 'none', padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontWeight: 500, fontSize: 14 }}>{cliente.nombre}</span>
          <span className="text-secondary" style={{ fontSize: 12 }}>{cliente.codigo_cliente}</span>
        </div>
        {direcciones.length > 1 ? (
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="text-secondary" style={{ fontSize: 13 }}>Dirección</span>
            <select value={direccionId ?? ''} onChange={(e) => setDireccionId(Number(e.target.value))}>
              {direcciones.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.principal ? '★ ' : ''}{d.nombre ? `${d.nombre}: ` : ''}{textoDireccion(d)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <div style={{ fontSize: 13 }}>
            <span className="text-secondary">Dirección: </span>{textoDireccion(dir)}
          </div>
        )}
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Email envío etiquetas</span>
          <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Bultos</span>
          <input type="number" min="1" required value={bultos} onChange={(e) => setBultos(e.target.value)} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Observaciones (opcional)</span>
          <textarea rows={3} value={observaciones} onChange={(e) => setObservaciones(e.target.value)} />
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary">Generar texto</button>
        </div>
      </form>
    </Modal>
  );
}
