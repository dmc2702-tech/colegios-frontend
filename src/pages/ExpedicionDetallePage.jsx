import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Printer, Users, RotateCcw, FileText, Plus, X, Edit3, Lock, MapPin } from 'lucide-react';
import { expedicionesApi } from '../api/expediciones';
import { agenciasApi } from '../api/agencias';
import { lotesApi } from '../api/lotes';
import { api } from '../api/client';
import Badge from '../components/Badge';
import IdTag from '../components/IdTag';
import { Dato, Historial } from '../components/DetalleComunes';
import MarcarEnviadaModal from '../components/modals/MarcarEnviadaModal';
import ObservacionImprimirModal from '../components/modals/ObservacionImprimirModal';
import { MAX_OBS_JUSTIFICANTE } from '../utils/observaciones';
import PaletsPanel from '../components/PaletsPanel';
import { useAuth } from '../context/AuthContext';
import { textoDireccion } from '../utils/direcciones';

export default function ExpedicionDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { puedeModificar, usuario } = useAuth();
  const [expedicion, setExpedicion] = useState(null);
  const [error, setError] = useState('');
  const [modalEnviada, setModalEnviada] = useState(false);
  const [modalJustificante, setModalJustificante] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [agencias, setAgencias] = useState([]);
  const [busquedaLote, setBusquedaLote] = useState('');
  const [lotesDisponibles, setLotesDisponibles] = useState([]);
  const [mostrarBuscador, setMostrarBuscador] = useState(false);
  const [editandoAgencia, setEditandoAgencia] = useState(false);
  const [nuevaAgenciaId, setNuevaAgenciaId] = useState('');
  const [direccionesPosibles, setDireccionesPosibles] = useState(null); // al pulsar «Cambiar» dirección
  const [nuevaDireccionId, setNuevaDireccionId] = useState('');

  const esAdmin = usuario?.rol === 'admin';
  const estaAbierta = expedicion?.estado === 'abierta';
  const puedeEditar = puedeModificar && estaAbierta;

  useEffect(() => { cargar(); }, [id]);
  useEffect(() => { agenciasApi.listar().then(setAgencias).catch(() => {}); }, []);

  useEffect(() => {
    if (!busquedaLote.trim()) { setLotesDisponibles([]); return; }
    const t = setTimeout(() => {
      // Solo lotes de la misma campaña que la expedición
      lotesApi.buscar({ estado: 'cerrado', sin_expedicion: 1, q: busquedaLote, campana_id: expedicion?.campana_id })
        .then(setLotesDisponibles)
        .catch(() => setLotesDisponibles([]));
    }, 250);
    return () => clearTimeout(t);
  }, [busquedaLote]);

  function cargar() {
    expedicionesApi.obtener(id).then(setExpedicion).catch((err) => setError(err.message));
  }

  async function reabrirExpedicion() {
    const msg = expedicion.estado === 'enviada'
      ? '¿Reabrir esta expedición ENVIADA? Podrás editarla manteniendo el mismo número.'
      : '¿Reabrir esta expedición? Podrás editar lotes, palets y agencia manteniendo el mismo número.';
    if (!window.confirm(msg)) return;

    setProcesando(true);
    setError('');
    try {
      await expedicionesApi.reabrir(id);
      cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  async function cerrarExpedicion() {
    if (!window.confirm('¿Cerrar la expedición? No podrás editarla salvo que la reabras.')) return;

    setProcesando(true);
    setError('');
    try {
      await expedicionesApi.cerrar(id);
      cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  async function anadirLote(lote) {
    setProcesando(true);
    setError('');
    try {
      await expedicionesApi.anadirLotes(id, [lote.id]);
      setBusquedaLote('');
      setLotesDisponibles([]);
      setMostrarBuscador(false);
      cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  async function quitarLote(lote_id) {
    const esUltimo = expedicion.lotes.length === 1;
    const msg = esUltimo
      ? `El lote ${lote_id} es el último de esta expedición. Si lo quitas, la expedición se borrará. ¿Seguir?`
      : `¿Quitar el lote ${lote_id} de esta expedición?`;
    if (!window.confirm(msg)) return;
    setProcesando(true);
    setError('');
    try {
      const r = await expedicionesApi.quitarLote(id, lote_id);
      if (r?.eliminada) {
        alert(`La expedición ${id} se ha quedado sin lotes y se ha borrado.`);
        navigate(-1);
        return;
      }
      cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  async function abrirCambioDireccion() {
    setError('');
    try {
      const lista = await expedicionesApi.direcciones(id);
      setDireccionesPosibles(lista);
      setNuevaDireccionId(String(lista.find((d) => d.elegida)?.id ?? expedicion.destino?.direccion_id ?? ''));
    } catch (err) {
      setError(err.message);
    }
  }

  async function guardarDireccion() {
    if (!nuevaDireccionId) return;
    setProcesando(true);
    setError('');
    try {
      await expedicionesApi.cambiarDireccion(id, Number(nuevaDireccionId));
      setDireccionesPosibles(null);
      cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  async function cambiarAgencia() {
    if (!nuevaAgenciaId) return;
    setProcesando(true);
    setError('');
    try {
      await expedicionesApi.cambiarAgencia(id, Number(nuevaAgenciaId));
      setEditandoAgencia(false);
      cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  function descargarEtiquetasPatels() {
    const token = localStorage.getItem('colegios_token');
    window.open(`/api/etiquetas/palets/expedicion/${id}?token=${token}`, '_blank');
  }

  if (error && !expedicion) return <div style={{ color: 'var(--color-danger-text)' }}>{error}</div>;
  if (!expedicion) return <div className="text-secondary">Cargando...</div>;

  const puedeCambiarDireccion = puedeModificar && (!expedicion.fue_enviada || esAdmin);
  const destino = expedicion.destino;

  const tonoEstado = expedicion.estado === 'enviada' ? 'green'
    : expedicion.estado === 'abierta' ? 'blue' : 'amber';
  const labelEstado = expedicion.estado === 'enviada' ? 'Enviada'
    : expedicion.estado === 'abierta' ? 'Abierta (editable)' : 'Cerrada';

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
        <button className="ghost" onClick={() => navigate(-1)}><ArrowLeft size={18} /></button>
        <IdTag prefix="Expedicion" value={expedicion.id} />
        <Badge tono={tonoEstado}>{labelEstado}</Badge>
        {expedicion.multiCliente && <Badge tono="pink" icon={Users}>Multi-cliente</Badge>}
        {expedicion.campana_nombre && <Badge tono="gray">Campaña {expedicion.campana_nombre}</Badge>}
        <div style={{ flex: 1 }} />

        {estaAbierta && puedeModificar && (
          <button
            onClick={cerrarExpedicion}
            disabled={procesando}
            className="primary"
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Lock size={15} /> Cerrar edición
          </button>
        )}

        {expedicion.estado === 'cerrada' && puedeModificar && (
          <button className="primary" onClick={() => setModalEnviada(true)}>Marcar como enviada</button>
        )}

        {puedeModificar && (expedicion.estado === 'cerrada' || (expedicion.estado === 'enviada' && esAdmin)) && (
          <button
            onClick={reabrirExpedicion}
            disabled={procesando}
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--color-warning-bg)', color: 'var(--color-warning-text)', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' }}
          >
            <Edit3 size={15} /> Reabrir para editar
          </button>
        )}

        {!!expedicion.es_local && puedeModificar && (
          <button
            onClick={() => setModalJustificante(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--color-primary-bg)', color: 'var(--color-primary-text)', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' }}
          >
            <FileText size={15} /> Justificante
          </button>
        )}
        <button onClick={() => api.abrirPdf(expedicionesApi.etiquetasUrl(expedicion.id))} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Printer size={15} /> Etiquetas bultos
        </button>
        {expedicion.palets && expedicion.palets.length > 0 && (
          <button onClick={descargarEtiquetasPatels} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--color-success-bg)', color: 'var(--color-success-text)', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' }}>
            <Printer size={15} /> Etiquetas palets
          </button>
        )}
      </div>

      {error && <div style={{ color: 'var(--color-danger-text)', marginBottom: 12, fontSize: 13 }}>{error}</div>}

      <div className="card" style={{ padding: '16px 20px', display: 'flex', gap: 28, flexWrap: 'wrap', marginBottom: 24, alignItems: 'center' }}>
        <div>
          <div className="text-secondary" style={{ fontSize: 12, marginBottom: 4 }}>Agencia</div>
          {editandoAgencia ? (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <select value={nuevaAgenciaId} onChange={(e) => setNuevaAgenciaId(e.target.value)} style={{ padding: '4px 8px' }}>
                <option value="">Selecciona...</option>
                {agencias.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
              </select>
              <button onClick={cambiarAgencia} disabled={!nuevaAgenciaId || procesando} className="primary" style={{ padding: '4px 10px', fontSize: 12 }}>Guardar</button>
              <button onClick={() => setEditandoAgencia(false)} style={{ padding: '4px 10px', fontSize: 12 }}>Cancelar</button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontWeight: 500 }}>{expedicion.agencia_nombre}</span>
              {puedeEditar && (
                <button
                  onClick={() => { setNuevaAgenciaId(expedicion.agencia_id); setEditandoAgencia(true); }}
                  style={{ padding: '2px 6px', fontSize: 11, background: 'transparent', border: '1px solid var(--color-border)', borderRadius: 4, cursor: 'pointer' }}
                >
                  <Edit3 size={11} />
                </button>
              )}
            </div>
          )}
        </div>
        <Dato label="Cerrada el">{new Date(expedicion.fecha_cierre).toLocaleDateString('es-ES')}</Dato>
        {expedicion.fecha_envio && <Dato label="Enviada el">{new Date(expedicion.fecha_envio).toLocaleDateString('es-ES')}</Dato>}
        <Dato label="Bultos totales">{expedicion.bultosTotales}</Dato>
        {expedicion.num_seguimiento && <Dato label="Nº seguimiento">{expedicion.num_seguimiento}</Dato>}
      </div>

      <div className="card" style={{ padding: '14px 20px', marginBottom: 24, display: 'flex', gap: 16, alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <MapPin size={18} className="text-tertiary" style={{ marginTop: 2 }} />
          <div>
            <div className="text-secondary" style={{ fontSize: 12, marginBottom: 2 }}>Dirección de entrega</div>
            {destino ? (
              <>
                <div style={{ fontWeight: 500, fontSize: 14 }}>
                  {destino.cliente_nombre}{destino.nombre_direccion ? ` · ${destino.nombre_direccion}` : ''}
                </div>
                <div style={{ fontSize: 13 }}>{textoDireccion(destino)}</div>
                {(destino.contacto_nombre || destino.telefono) && (
                  <div className="text-secondary" style={{ fontSize: 12 }}>
                    {[destino.contacto_nombre, destino.telefono].filter(Boolean).join(' · ')}
                  </div>
                )}
              </>
            ) : (
              <div className="text-secondary" style={{ fontSize: 13 }}>Sin dirección</div>
            )}
          </div>
        </div>

        {direccionesPosibles ? (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <select value={nuevaDireccionId} onChange={(e) => setNuevaDireccionId(e.target.value)} style={{ maxWidth: 420 }}>
              {direccionesPosibles.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.cliente_nombre}{d.nombre ? ` · ${d.nombre}` : ''}{d.principal ? ' (principal)' : ''}: {textoDireccion(d)}
                </option>
              ))}
            </select>
            <button className="primary" onClick={guardarDireccion} disabled={procesando || !nuevaDireccionId}>Guardar</button>
            <button onClick={() => setDireccionesPosibles(null)}>Cancelar</button>
          </div>
        ) : (
          puedeCambiarDireccion && <button onClick={abrirCambioDireccion}>Cambiar</button>
        )}
      </div>

      {(expedicion.palets && expedicion.palets.length > 0) || (expedicion.estado !== 'enviada' && puedeModificar) ? (
        <>
          <h2 style={{ marginBottom: 10 }}>{expedicion.palets?.length > 0 ? 'Palets' : 'Gestionar palets'}</h2>
          <div style={{ marginBottom: 28 }}>
            <PaletsPanel expedicion={expedicion} onActualizar={() => cargar()} />
          </div>
        </>
      ) : null}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <h2 style={{ margin: 0 }}>Lotes incluidos</h2>
        {puedeEditar && (
          <button
            onClick={() => setMostrarBuscador(!mostrarBuscador)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--color-primary-bg)', color: 'var(--color-primary-text)', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: 13 }}
          >
            <Plus size={14} /> Añadir lote
          </button>
        )}
      </div>

      {mostrarBuscador && puedeEditar && (
        <div className="card" style={{ padding: 12, marginBottom: 12 }}>
          <input
            type="text"
            value={busquedaLote}
            onChange={(e) => setBusquedaLote(e.target.value)}
            placeholder="Buscar lote cerrado disponible (nº o cliente)..."
            style={{ width: '100%', marginBottom: 8 }}
            autoFocus
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 240, overflowY: 'auto' }}>
            {lotesDisponibles.length === 0 && busquedaLote && (
              <span className="text-tertiary" style={{ fontSize: 12 }}>Sin resultados.</span>
            )}
            {lotesDisponibles.map(l => (
              <button
                key={l.id}
                onClick={() => anadirLote(l)}
                disabled={procesando}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 6, background: 'transparent', cursor: 'pointer', textAlign: 'left' }}
              >
                <div>
                  <div style={{ fontWeight: 500, fontSize: 13 }}>Lote {l.id} · {l.cliente_nombre}</div>
                  <div className="text-secondary" style={{ fontSize: 11 }}>{l.bultos} bultos</div>
                </div>
                <Plus size={14} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 28 }}>
        {expedicion.lotes.map((l) => (
          <div key={l.id} className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <Link to={`/lotes/${l.id}`} style={{ flex: 1, textDecoration: 'none', color: 'inherit' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                <IdTag prefix="Lote" value={l.id} />
                {l.grupo && <Badge tono="gray">{l.grupo}</Badge>}
                {l.estado === 'abierto' && <Badge tono="blue">Editable</Badge>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--color-text-secondary)' }}>{l.codigo_cliente || 's/c'}</span>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{l.cliente_nombre}</span>
              </div>
              <span className="text-secondary" style={{ fontSize: 12 }}>{l.num_albaranes} albaranes</span>
            </Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="text-secondary" style={{ fontSize: 13 }}>{l.bultos} bultos</span>
              {puedeEditar && (
                <button
                  onClick={() => quitarLote(l.id)}
                  disabled={procesando}
                  title="Quitar lote de la expedición"
                  style={{ padding: '4px 8px', background: 'var(--color-danger-bg)', color: 'var(--color-danger-text)', border: 'none', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <h2 style={{ marginBottom: 10 }}>Historial de movimientos</h2>
      <Historial movimientos={expedicion.historial} />

      {modalEnviada && (
        <MarcarEnviadaModal
          expedicion={expedicion}
          onClose={() => setModalEnviada(false)}
          onSuccess={() => { setModalEnviada(false); cargar(); }}
        />
      )}
      {modalJustificante && (
        <ObservacionImprimirModal
          titulo={`Justificante de la expedición ${expedicion.id}`}
          etiqueta="Observaciones del justificante"
          valorInicial={expedicion.observacion_justificante}
          maxLength={MAX_OBS_JUSTIFICANTE}
          puedeModificar={puedeModificar}
          guardar={(texto) => expedicionesApi.guardarObservacionJustificante(expedicion.id, texto)}
          imprimir={() => api.abrirPdf(expedicionesApi.justificanteUrl(expedicion.id))}
          onGuardada={(texto) => setExpedicion((e) => ({ ...e, observacion_justificante: texto }))}
          onClose={() => setModalJustificante(false)}
        />
      )}
    </div>
  );
}
