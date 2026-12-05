import { useEffect, useState } from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import { borradoApi } from '../api/borrado';
import { clientesApi } from '../api/clientes';
import { useCampana } from '../context/CampanaContext';

const ETIQUETAS = {
  lotes: 'Lotes', albaranes: 'Albaranes', expediciones: 'Expediciones',
  palets: 'Palets', fichas: 'Fichas', direcciones: 'Direcciones',
};

// Pestaña de Administración (solo administrador) para borrar una campaña entera o un cliente.
// Paso 1: elegir y ver qué se borra. Paso 2: escribir el nombre exacto y confirmar.
export default function BorradoPanel() {
  const { campanas, recargar } = useCampana();
  const [tipo, setTipo] = useState('cliente');
  const [clientes, setClientes] = useState([]);
  const [id, setId] = useState('');
  const [plan, setPlan] = useState(null);
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState('');
  const [hecho, setHecho] = useState(null);
  const [trabajando, setTrabajando] = useState(false);

  function cargarClientes() {
    clientesApi.listar({ incluir_sin_ficha: 1, incluir_baja: 1 }).then(setClientes).catch(() => {});
  }
  useEffect(cargarClientes, []);

  function reiniciar(nuevoTipo) {
    if (nuevoTipo) setTipo(nuevoTipo);
    setId(''); setPlan(null); setConfirmacion(''); setError('');
  }

  async function verQueSeBorra() {
    setError(''); setPlan(null); setConfirmacion(''); setHecho(null);
    try {
      setPlan(await borradoApi.vistaPrevia(tipo, id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function borrar() {
    setTrabajando(true);
    setError('');
    try {
      const r = await borradoApi.borrar(plan.tipo, plan.id, confirmacion);
      setHecho(r);
      reiniciar();
      if (r.tipo === 'campana') await recargar();
      else cargarClientes();
    } catch (err) {
      setError(err.message);
    } finally {
      setTrabajando(false);
    }
  }

  const listaOpciones = tipo === 'campana'
    ? campanas.map((c) => ({ id: c.id, texto: c.nombre }))
    : clientes.map((c) => ({ id: c.id, texto: `${c.nombre}${c.codigo_cliente ? ` (${c.codigo_cliente})` : ''}${c.activo ? '' : ' · dado de baja'}` }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <p className="text-secondary" style={{ fontSize: 13 }}>
        Borra para siempre una campaña entera o un cliente con todo lo suyo. Antes de borrar se hace una copia de
        seguridad de la base de datos. Del historial de lo borrado solo queda un apunte con quién, cuándo y cuánto se borró.
      </p>

      {hecho && (
        <div className="card" style={{ padding: '12px 16px', background: 'var(--color-success-bg)', color: 'var(--color-success-text)', border: 'none', fontSize: 13 }}>
          {hecho.tipo === 'campana' ? `Campaña ${hecho.nombre} borrada.` : `Cliente ${hecho.nombre} borrado.`} Copia previa: {hecho.copia}
        </div>
      )}

      <div className="card" style={{ padding: '14px 18px', display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Qué quieres borrar</span>
          <select value={tipo} onChange={(e) => reiniciar(e.target.value)}>
            <option value="cliente">Un cliente</option>
            <option value="campana">Una campaña entera</option>
          </select>
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 240 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>{tipo === 'campana' ? 'Campaña' : 'Cliente'}</span>
          <select value={id} onChange={(e) => { setId(e.target.value); setPlan(null); setConfirmacion(''); }}>
            <option value="">Elige...</option>
            {listaOpciones.map((o) => <option key={o.id} value={o.id}>{o.texto}</option>)}
          </select>
        </label>
        <button onClick={verQueSeBorra} disabled={!id}>Ver qué se borra</button>
      </div>

      {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}

      {plan && (
        <div className="card" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14, borderColor: 'var(--color-danger-text)' }}>
          <h3>Se borrará {plan.tipo === 'campana' ? `la campaña ${plan.nombre}` : `el cliente ${plan.nombre}`}</h3>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            {Object.entries(plan.recuentos).map(([k, v]) => (
              <div key={k}>
                <div className="text-secondary" style={{ fontSize: 12 }}>{ETIQUETAS[k] || k}</div>
                <div style={{ fontWeight: 600, fontSize: 18 }}>{v}</div>
              </div>
            ))}
          </div>
          {plan.tipo === 'campana' && <div className="text-secondary" style={{ fontSize: 13 }}>Los clientes no se borran.</div>}
          {plan.tipo === 'cliente' && <div className="text-secondary" style={{ fontSize: 13 }}>Se borra de todas las campañas.</div>}

          {[...plan.bloqueos, ...plan.avisos].map((a, i) => (
            <div key={i} className="aviso"><AlertTriangle size={15} /> {a}</div>
          ))}

          {plan.bloqueos.length === 0 && (
            <>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 420 }}>
                <span style={{ fontSize: 13 }}>
                  Para confirmar, escribe exactamente: <strong>{plan.confirmacion}</strong>
                </span>
                <input value={confirmacion} onChange={(e) => setConfirmacion(e.target.value)} autoComplete="off" />
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => reiniciar()}>Cancelar</button>
                <button
                  className="danger"
                  onClick={borrar}
                  disabled={trabajando || confirmacion.trim() !== plan.confirmacion}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Trash2 size={15} /> {trabajando ? 'Borrando...' : 'Borrar para siempre'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
