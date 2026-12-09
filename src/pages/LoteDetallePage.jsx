import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Printer, Pencil, Trash2, RotateCcw } from 'lucide-react';
import { lotesApi } from '../api/lotes';
import { api } from '../api/client';
import Badge from '../components/Badge';
import IdTag from '../components/IdTag';
import { Dato, Historial } from '../components/DetalleComunes';
import EditarAlbaranModal from '../components/modals/EditarAlbaranModal';
import ObservacionImprimirModal from '../components/modals/ObservacionImprimirModal';
import { MAX_OBS_ETIQUETAS } from '../utils/observaciones';
import { useAuth } from '../context/AuthContext';

export default function LoteDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { puedeModificar, esAdmin } = useAuth();
  const [lote, setLote] = useState(null);
  const [error, setError] = useState('');
  const [albaranEditando, setAlbaranEditando] = useState(null);
  const [eliminando, setEliminando] = useState(null);
  const [reabriendo, setReabriendo] = useState(false);
  const [editandoGrupo, setEditandoGrupo] = useState(false);
  const [grupoTemp, setGrupoTemp] = useState('');
  const [modalEtiquetas, setModalEtiquetas] = useState(false);

  useEffect(() => { cargar(); }, [id]);

  function cargar() {
    lotesApi.obtener(id).then(setLote).catch((err) => setError(err.message));
  }

  async function eliminarAlbaran(albaranId) {
    if (!window.confirm('¿Eliminar este albarán? Esta acción no se puede deshacer.')) return;

    setEliminando(albaranId);
    try {
      await api.delete(`/api/albaranes/${albaranId}`);
      cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setEliminando(null);
    }
  }

  async function guardarGrupo() {
    try {
      await lotesApi.editar(id, { grupo: grupoTemp || null });
      setLote({ ...lote, grupo: grupoTemp || null });
      setEditandoGrupo(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function reabrirLote() {
    if (!window.confirm('¿Reabrir este lote para modificar albaranes?')) return;

    setReabriendo(true);
    try {
      await lotesApi.reabrir(id, 'Reapertura para modificar albaranes');
      await cargar();
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setReabriendo(false);
    }
  }

  if (error) return <div style={{ color: 'var(--color-danger-text)' }}>{error}</div>;
  if (!lote) return <div className="text-secondary">Cargando...</div>;

  const editable = puedeModificar && lote.estado === 'abierto';

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
        <button className="ghost" onClick={() => navigate(-1)}><ArrowLeft size={18} /></button>
        <IdTag prefix="Lote" value={lote.id} />
        {lote.grupo && <Badge tono="teal">{lote.grupo}</Badge>}
        <Badge tono={lote.estado === 'cerrado' ? 'gray' : 'amber'}>{lote.estado === 'cerrado' ? 'Cerrado' : 'Abierto'}</Badge>
        {lote.campana_nombre && <Badge tono="gray">Campaña {lote.campana_nombre}</Badge>}
        <div style={{ flex: 1 }} />
        {lote.estado === 'cerrado' && esAdmin && (
          <button onClick={reabrirLote} disabled={reabriendo} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <RotateCcw size={15} /> Reabrir
          </button>
        )}
        {lote.estado === 'cerrado' && (
          <button onClick={() => setModalEtiquetas(true)} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Printer size={15} /> Etiquetas
          </button>
        )}
      </div>

      <div className="card" style={{ padding: '16px 20px', display: 'flex', gap: 28, flexWrap: 'wrap', marginBottom: 24, alignItems: 'flex-start' }}>
        <Dato label="Cliente"><Link to={`/clientes/${lote.cliente_id}`}>Ver ficha</Link></Dato>
        <Dato label="Bultos">{lote.bultos ?? '-'}</Dato>
        <Dato label="Abierto el">{new Date(lote.fecha_apertura).toLocaleDateString('es-ES')}</Dato>
        {lote.fecha_cierre && <Dato label="Cerrado el">{new Date(lote.fecha_cierre).toLocaleDateString('es-ES')}</Dato>}
        {lote.observacion_cierre && <Dato label="Observacion">{lote.observacion_cierre}</Dato>}
        {lote.observacion_etiquetas && <Dato label="Observación en etiquetas">{lote.observacion_etiquetas}</Dato>}
        {lote.expedicion_id && <Dato label="Expedicion"><Link to={`/expediciones/${lote.expedicion_id}`}>Expedicion {lote.expedicion_id}</Link></Dato>}
        {puedeModificar && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="text-secondary" style={{ fontSize: 12 }}>Grupo</span>
            {editandoGrupo ? (
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  value={grupoTemp}
                  onChange={(e) => setGrupoTemp(e.target.value)}
                  placeholder="Ej: 1ºESO, Infantil..."
                  style={{ width: 140 }}
                  autoFocus
                />
                <button onClick={guardarGrupo} className="primary" style={{ padding: '4px 10px', fontSize: 12 }}>✓</button>
                <button onClick={() => setEditandoGrupo(false)} className="ghost" style={{ padding: '4px 10px', fontSize: 12 }}>✕</button>
              </div>
            ) : (
              <button onClick={() => { setEditandoGrupo(true); setGrupoTemp(lote.grupo || ''); }} style={{ textAlign: 'left', padding: 0, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-link-text)', fontSize: 14, fontWeight: 500 }}>
                {lote.grupo || '(sin grupo)'}
              </button>
            )}
          </div>
        )}
      </div>

      <h2 style={{ marginBottom: 10 }}>Albaranes incluidos ({lote.albaranes.length})</h2>

      {editable ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 28 }}>
          {lote.albaranes.length === 0 && <div className="text-secondary">Este lote todavia no tiene albaranes.</div>}
          {lote.albaranes.map((a) => (
            <div key={a.id} className="card" style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 500, fontSize: 14 }}>Albaran {a.numero}</span>
                {a.num_lotes > 1 && <Badge tono="pink">en {a.num_lotes} lotes</Badge>}
                {a.nota && <span className="text-secondary" style={{ fontSize: 12 }}>· {a.nota}</span>}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="ghost" title="Editar albaran" onClick={() => setAlbaranEditando(a)}>
                  <Pencil size={14} />
                </button>
                <button
                  className="ghost"
                  title="Eliminar albaran"
                  onClick={() => eliminarAlbaran(a.id)}
                  disabled={eliminando === a.id}
                  style={{ color: 'var(--color-danger-text)' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 28 }}>
          {lote.albaranes.map((a) => <Badge key={a.id} tono="gray">Albaran {a.numero}</Badge>)}
        </div>
      )}

      <h2 style={{ marginBottom: 10 }}>Historial de movimientos</h2>
      <Historial movimientos={lote.historial} />

      {albaranEditando && (
        <EditarAlbaranModal
          albaran={albaranEditando}
          loteActualId={lote.id}
          onClose={() => setAlbaranEditando(null)}
          onSuccess={() => { setAlbaranEditando(null); cargar(); }}
        />
      )}
      {modalEtiquetas && (
        <ObservacionImprimirModal
          titulo={`Etiquetas del lote ${lote.id}`}
          etiqueta="Observación para las etiquetas"
          valorInicial={lote.observacion_etiquetas}
          maxLength={MAX_OBS_ETIQUETAS}
          puedeModificar={puedeModificar}
          guardar={(texto) => lotesApi.guardarObservacionEtiquetas(lote.id, texto)}
          imprimir={() => api.abrirPdf(lotesApi.etiquetasUrl(lote.id))}
          onGuardada={() => cargar()}
          onClose={() => setModalEtiquetas(false)}
        />
      )}
    </div>
  );
}
