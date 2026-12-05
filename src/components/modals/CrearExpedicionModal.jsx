import { useEffect, useState } from 'react';
import Modal from '../Modal';
import Badge from '../Badge';
import { Users, Search } from 'lucide-react';
import { lotesApi } from '../../api/lotes';
import { agenciasApi } from '../../api/agencias';
import { expedicionesApi } from '../../api/expediciones';
import { api } from '../../api/client';
import { direccionesApi } from '../../api/direcciones';
import { textoDireccion } from '../../utils/direcciones';

export default function CrearExpedicionModal({ cliente, onClose, onSuccess }) {
  const [lotesPropios, setLotesPropios] = useState([]);
  const [busquedaOtros, setBusquedaOtros] = useState('');
  const [lotesOtros, setLotesOtros] = useState([]);
  const [seleccionados, setSeleccionados] = useState({}); // { [loteId]: loteObj }
  const [agencias, setAgencias] = useState([]);
  const [agenciaId, setAgenciaId] = useState('');
    const [generarEtiquetas, setGenerarEtiquetas] = useState(false);
  const [capacidadPalet, setCapacidadPalet] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [direccionesPorCliente, setDireccionesPorCliente] = useState({}); // { [clienteId]: [direcciones] }
  const [direccionId, setDireccionId] = useState(null); // null = la de por defecto

  useEffect(() => {
    lotesApi.buscar({ estado: 'cerrado', sin_expedicion: 1, cliente_id: cliente.id }).then(setLotesPropios);
    agenciasApi.listar().then(setAgencias);
  }, [cliente.id]);

  useEffect(() => {
    if (!busquedaOtros.trim()) { setLotesOtros([]); return; }
    const t = setTimeout(() => {
      lotesApi.buscar({ estado: 'cerrado', sin_expedicion: 1, q: busquedaOtros }).then((res) =>
        setLotesOtros(res.filter((l) => l.cliente_id !== cliente.id))
      );
    }, 250);
    return () => clearTimeout(t);
  }, [busquedaOtros, cliente.id]);

  function toggleLote(lote) {
    setSeleccionados((prev) => {
      const next = { ...prev };
      if (next[lote.id]) delete next[lote.id];
      else next[lote.id] = lote;
      return next;
    });
  }

  const lista = Object.values(seleccionados);
  const bultosTotales = lista.reduce((s, l) => s + (l.bultos || 0), 0);
  const clientesIncluidos = [...new Set(lista.map((l) => l.cliente_nombre))];
  const agenciaSeleccionada = agencias.find((a) => String(a.id) === String(agenciaId));

  // Direcciones posibles: las de los clientes de los lotes elegidos.
  // Por defecto, la principal del cliente del lote más antiguo (número más bajo).
  const clienteIds = [...new Set(lista.map((l) => l.cliente_id))];
  const claveClientes = clienteIds.sort((a, b) => a - b).join(',');
  useEffect(() => {
    for (const cid of clienteIds) {
      if (direccionesPorCliente[cid]) continue;
      direccionesApi.listar(cid)
        .then((dirs) => setDireccionesPorCliente((prev) => ({ ...prev, [cid]: dirs })))
        .catch(() => setDireccionesPorCliente((prev) => ({ ...prev, [cid]: [] })));
    }
  }, [claveClientes]); // eslint-disable-line react-hooks/exhaustive-deps

  const nombreCliente = Object.fromEntries(lista.map((l) => [l.cliente_id, l.cliente_nombre]));
  const direcciones = clienteIds.flatMap((cid) =>
    (direccionesPorCliente[cid] || []).map((d) => ({ ...d, cliente_nombre: nombreCliente[cid] }))
  );
  const primerLote = [...lista].sort((a, b) => a.id - b.id)[0];
  const porDefecto = primerLote
    ? (direccionesPorCliente[primerLote.cliente_id] || []).find((d) => d.principal) || null
    : null;
  const direccionElegida = direcciones.find((d) => d.id === direccionId) || porDefecto;

  async function handleSubmit(e) {
    e.preventDefault();
    if (lista.length === 0) { setError('Selecciona al menos un lote'); return; }
    if (!agenciaId) { setError('Selecciona una agencia de transporte'); return; }

    setGuardando(true);
    setError('');
    try {
            const expedicion = await expedicionesApi.crear({
        agencia_id: Number(agenciaId),
        lote_ids: lista.map((l) => l.id),
        capacidad_palet_bultos: capacidadPalet ? Number(capacidadPalet) : undefined,
        direccion_entrega_id: direccionElegida?.id,
      });
      if (generarEtiquetas) {
        await api.abrirPdf(expedicionesApi.etiquetasUrl(expedicion.id));
      }
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  function filaLote(lote) {
    return (
      <label key={lote.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
        <input type="checkbox" checked={!!seleccionados[lote.id]} onChange={() => toggleLote(lote)} style={{ width: 'auto' }} />
        <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 500, fontSize: 14 }}>Lote {lote.id}</span>
              {lote.grupo && <Badge tono="gray">{lote.grupo}</Badge>}
            </div>
            <span className="text-secondary" style={{ fontSize: 12 }}>{lote.cliente_nombre}</span>
          </div>
          <span className="text-secondary" style={{ fontSize: 13 }}>{lote.bultos} bultos</span>
        </div>
      </label>
    );
  }

  return (
    <Modal titulo="Nueva expedicion" onClose={onClose} width={460}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {clientesIncluidos.length > 1 && (
          <Badge tono="pink" icon={Users}>Multi-cliente</Badge>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Lotes cerrados de {cliente.nombre}</span>
          {lotesPropios.length === 0 && <span className="text-tertiary" style={{ fontSize: 13 }}>No hay lotes cerrados pendientes de expedicion.</span>}
          {lotesPropios.map(filaLote)}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Anadir lote de otro cliente (p.ej. su AMPA)</span>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
            <input value={busquedaOtros} onChange={(e) => setBusquedaOtros(e.target.value)} placeholder="Buscar por nombre de cliente o nº de lote..." style={{ width: '100%', paddingLeft: 30 }} />
          </div>
          {lotesOtros.map(filaLote)}
        </div>

        <div className="card" style={{ background: 'var(--color-bg-secondary)', padding: '12px 16px', display: 'flex', gap: 24, flexWrap: 'wrap', border: 'none' }}>
          <div><div className="text-secondary" style={{ fontSize: 12 }}>Lotes</div><div style={{ fontWeight: 600 }}>{lista.length}</div></div>
          <div><div className="text-secondary" style={{ fontSize: 12 }}>Bultos</div><div style={{ fontWeight: 600 }}>{bultosTotales}</div></div>
          <div><div className="text-secondary" style={{ fontSize: 12 }}>Clientes</div><div style={{ fontWeight: 600, fontSize: 13 }}>{clientesIncluidos.join(' + ') || '-'}</div></div>
        </div>

        {lista.length > 0 && (
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="text-secondary" style={{ fontSize: 13 }}>Dirección de entrega</span>
            {direcciones.length > 1 ? (
              <select value={direccionElegida?.id ?? ''} onChange={(e) => setDireccionId(Number(e.target.value))}>
                {direcciones.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.cliente_nombre}{d.nombre ? ` · ${d.nombre}` : ''}{d.principal ? ' (principal)' : ''}: {textoDireccion(d)}
                  </option>
                ))}
              </select>
            ) : (
              <span style={{ fontSize: 13 }}>
                {direccionElegida ? `${direccionElegida.cliente_nombre}: ${textoDireccion(direccionElegida)}` : 'Se usará la dirección principal del cliente'}
              </span>
            )}
          </label>
        )}

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 240 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Capacidad por palet (bultos) - opcional</span>
          <input
            type="number"
            value={capacidadPalet}
            onChange={(e) => setCapacidadPalet(e.target.value)}
            placeholder="Ej: 25"
            min="1"
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 240 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Agencia de transporte</span>
          <select required value={agenciaId} onChange={(e) => setAgenciaId(e.target.value)}>
            <option value="">Selecciona agencia...</option>
            {agencias.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
          </select>
        </label>

        {!!agenciaSeleccionada?.es_local && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
            <input type="checkbox" checked={generarEtiquetas} onChange={(e) => setGenerarEtiquetas(e.target.checked)} style={{ width: 'auto' }} />
            <div>
              <div style={{ fontWeight: 500, fontSize: 14 }}>Generar etiquetas de expedicion</div>
              <div className="text-secondary" style={{ fontSize: 12 }}>Formato A6, una por bulto, para tu agencia local</div>
            </div>
          </label>
        )}

        <div className="text-tertiary" style={{ fontSize: 12 }}>
          La expedicion quedara cerrada y lista para enviar. La fecha real de envio se registra despues, al marcarla como enviada.
        </div>

        {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary" disabled={guardando}>
            {guardando ? 'Creando...' : 'Cerrar expedicion'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
