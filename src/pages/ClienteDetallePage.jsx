import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, FolderPlus, Truck, Package, User, Phone, MapPin, Calendar, StickyNote, Printer, Undo2, Pencil, Star, Trash2, History } from 'lucide-react';
import { clientesApi } from '../api/clientes';
import Badge from '../components/Badge';
import IdTag from '../components/IdTag';
import AltaAlbaranModal from '../components/modals/AltaAlbaranModal';
import AbrirLoteModal from '../components/modals/AbrirLoteModal';
import CerrarLoteModal from '../components/modals/CerrarLoteModal';
import CrearExpedicionModal from '../components/modals/CrearExpedicionModal';
import MarcarEnviadaModal from '../components/modals/MarcarEnviadaModal';
import DevolucionModal from '../components/modals/DevolucionModal';
import CartelModal from '../components/modals/CartelModal';
import ClienteFormModal from '../components/modals/ClienteFormModal';
import DireccionModal from '../components/modals/DireccionModal';
import { Historial } from '../components/DetalleComunes';
import { direccionesApi } from '../api/direcciones';
import { textoDireccion } from '../utils/direcciones';
import { useAuth } from '../context/AuthContext';
import { useCampana } from '../context/CampanaContext';

const FILTROS = [
  { id: 'todo', label: 'Todo' },
  { id: 'lote', label: 'Lotes cerrados' },
  { id: 'expedicion', label: 'Expediciones' },
];

function abrirCartel(nombreColegio, fechaEntrega, telefono, poblacion, observaciones) {
  const ventana = window.open('', '_blank');
  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Cartel</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Comic Sans MS', 'Trebuchet MS', cursive, sans-serif; background: white; }
        @page { size: A4 landscape; margin: 0; }
        .cartel { width: 297mm; height: 210mm; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 50px; padding: 60px; }
        .nombre { font-size: 56px; font-weight: bold; text-align: center; color: #1a1a1a; }
        .fecha { font-size: 40px; text-align: center; color: #666; }
        .telefono { font-size: 36px; text-align: center; color: #444; }
        .poblacion { font-size: 28px; text-align: center; color: #666; }
        .observaciones { font-size: 24px; text-align: center; color: #333; border-top: 3px dashed #999; padding-top: 30px; max-width: 900px; }
      </style>
    </head>
    <body>
      <div class="cartel">
        <div class="nombre">${nombreColegio}</div>
        <div class="fecha">${fechaEntrega}</div>
        <div class="telefono">${telefono}</div>
        <div class="poblacion">${poblacion}</div>
        ${observaciones ? `<div class="observaciones">${observaciones}</div>` : ''}
      </div>
      <script>
        window.onload = function() { window.print(); };
      </script>
    </body>
    </html>
  `;
  ventana.document.write(html);
  ventana.document.close();
}

export default function ClienteDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { puedeModificar } = useAuth();
  const { campanaId, esActual, setCampanaId } = useCampana();

  const [cliente, setCliente] = useState(null);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState('todo');
  const [modal, setModal] = useState(null);
  const [cambios, setCambios] = useState(null); // historial de cambios del cliente (se carga al pedirlo)

  useEffect(() => { setCambios(null); cargar(); }, [id, campanaId]);

  async function cargar() {
    setError('');
    try {
      const datos = await clientesApi.obtener(id);
      setCliente(datos);
    } catch (err) {
      setError(err.message);
    }
  }

  async function verCambios() {
    if (cambios) { setCambios(null); return; }
    try {
      const h = await clientesApi.historial(id);
      setCambios([...h].reverse());
    } catch (err) {
      alert(err.message);
    }
  }

  async function accionDireccion(fn) {
    try {
      await fn();
      cargar();
    } catch (err) {
      alert(err.message);
    }
  }

  function cerrarModal() {
    setModal(null);
    cargar();
  }

  if (error) return <div style={{ color: 'var(--color-danger-text)' }}>{error}</div>;
  if (!cliente) return <div className="text-secondary">Cargando...</div>;

  const historial = [
    ...cliente.lotesCerrados.map((l) => ({ tipo: 'lote', fecha: l.fecha_cierre, datos: l })),
    ...cliente.expediciones.map((e) => ({ tipo: 'expedicion', fecha: e.fecha_envio || e.fecha_cierre, datos: e })),
  ]
    .filter((item) => filtro === 'todo' || item.tipo === filtro)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  const hayLotesParaExpedicion = cliente.lotesCerrados.some((l) => !l.expedicion_id);

  return (
    <div>
      {/* cabecera */}
      <div className="card" style={{ padding: '18px 22px', marginBottom: 24, display: 'flex', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 18, color: 'var(--color-text-secondary)' }}>{cliente.codigo_cliente || 's/c'}</span>
              <h1 style={{ margin: 0 }}>{cliente.nombre}</h1>
            </div>
            <Badge tono="gray">{cliente.tipo === 'ampa' ? 'AMPA' : 'Colegio'}</Badge>
            {puedeModificar && (
              <button onClick={() => setModal({ tipo: 'editarFicha' })} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Pencil size={15} /> Editar
              </button>
            )}
            <button onClick={() => setModal({ tipo: 'cartel' })} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Printer size={16} /> Cartel
            </button>
            <button onClick={() => setModal({ tipo: 'devolucion' })} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Undo2 size={16} /> Devolución
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }} className="text-secondary">
            {cliente.contacto_nombre && <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}><User size={14} /> {cliente.contacto_nombre}</span>}
            {cliente.telefono && <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}><Phone size={14} /> {cliente.telefono}</span>}
            {cliente.ubicacion_almacen && <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}><MapPin size={14} /> {cliente.ubicacion_almacen}</span>}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'flex-end' }} className="text-secondary">
          {cliente.calendario_notas && <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}><Calendar size={14} /> {cliente.calendario_notas}</span>}
          {cliente.especificaciones && <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, maxWidth: 260, textAlign: 'right' }}><StickyNote size={14} /> {cliente.especificaciones}</span>}
        </div>
      </div>

      {/* aviso de ficha */}
      {cliente.ficha_estado === 'pendiente' && (
        <div className="aviso" style={{ marginBottom: 16 }}>
          La ficha de la campaña {cliente.campana_nombre} se copió de otro año y está pendiente de revisar (fecha límite y ubicación están vacías).
          {puedeModificar && <button onClick={() => setModal({ tipo: 'revisarFicha' })}>Revisar ficha</button>}
        </div>
      )}
      {!cliente.tiene_ficha && (
        <div className="aviso" style={{ marginBottom: 16 }}>
          {esActual
            ? `Este cliente aún no tiene ficha en la campaña ${cliente.campana_nombre}. Se creará sola, copiando la del último año, con su primer lote o albarán. Mientras, ves los datos de su ficha más reciente.`
            : `Este cliente no tuvo ficha en la campaña ${cliente.campana_nombre}. Los datos que ves son de su ficha más reciente.`}
        </div>
      )}

      {/* campañas en las que tiene ficha */}
      {cliente.fichas?.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 20, fontSize: 13 }}>
          <span className="text-secondary">Fichas por campaña:</span>
          {cliente.fichas.map((f) => (
            <button
              key={f.id}
              className={f.campana_id === campanaId ? 'primary' : ''}
              style={{ padding: '4px 10px', fontSize: 13 }}
              onClick={() => setCampanaId(f.campana_id)}
            >
              {f.campana_nombre}{f.estado === 'pendiente' ? ' · pendiente' : ''}
            </button>
          ))}
        </div>
      )}

      {/* direcciones de entrega */}
      {cliente.tiene_ficha && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <h2>Direcciones de entrega</h2>
            {puedeModificar && (
              <button onClick={() => setModal({ tipo: 'direccion' })} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Plus size={15} /> Añadir dirección
              </button>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 28 }}>
            {cliente.direcciones.map((d) => (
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
                      <button onClick={() => accionDireccion(() => direccionesApi.hacerPrincipal(d.id))}>Hacer principal</button>
                    )}
                    <button onClick={() => setModal({ tipo: 'direccion', direccion: d })} title="Editar"><Pencil size={14} /></button>
                    {!d.principal && (
                      <button
                        className="danger"
                        title="Eliminar"
                        onClick={() => {
                          if (window.confirm(`¿Eliminar la dirección «${d.nombre || textoDireccion(d)}»?`)) {
                            accionDireccion(() => direccionesApi.eliminar(d.id));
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
        </>
      )}

      {/* lotes abiertos */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <h2>Lotes abiertos</h2>
        {puedeModificar && esActual && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setModal({ tipo: 'abrirLote' })} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <FolderPlus size={15} /> Abrir lote
            </button>
            <button className="primary" onClick={() => setModal({ tipo: 'altaAlbaran' })} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Plus size={15} /> Nuevo albaran
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 28 }}>
        {cliente.lotesAbiertos.length === 0 && (
          <div className="card text-secondary" style={{ padding: 20, textAlign: 'center' }}>
            {esActual
              ? 'No hay ningun lote abierto. Se abrira uno automaticamente con el primer albaran.'
              : 'No hay ningun lote abierto en esta campaña.'}
          </div>
        )}
        {cliente.lotesAbiertos.map((lote) => (
          <div
            key={lote.id}
            className="card"
            onClick={() => navigate(`/lotes/${lote.id}`)}
            style={{ background: 'var(--color-bg-secondary)', border: 'none', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, cursor: 'pointer' }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <IdTag prefix="Lote" value={lote.id} />
                {lote.grupo && <Badge tono="teal">{lote.grupo}</Badge>}
              </div>
              <span className="text-secondary" style={{ fontSize: 13 }}>
                {lote.num_albaranes} albaranes · abierto desde {new Date(lote.fecha_apertura).toLocaleDateString('es-ES')}
              </span>
            </div>
            {puedeModificar && (
              <button onClick={(e) => { e.stopPropagation(); setModal({ tipo: 'cerrarLote', lote }); }}>Cerrar lote</button>
            )}
          </div>
        ))}
      </div>

      {/* historial */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <h2>Historial</h2>
        <div style={{ display: 'flex', gap: 6 }}>
          {puedeModificar && hayLotesParaExpedicion && (
            <button className="primary" onClick={() => setModal({ tipo: 'crearExpedicion' })} style={{ display: 'flex', alignItems: 'center', gap: 6, marginRight: 8 }}>
              <Truck size={15} /> Nueva expedicion
            </button>
          )}
          {FILTROS.map((f) => (
            <button key={f.id} className={filtro === f.id ? 'primary' : ''} onClick={() => setFiltro(f.id)}>{f.label}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {historial.length === 0 && <div className="text-secondary">No hay movimientos todavia.</div>}
        {historial.map((item) => {
          const esExpedicion = item.tipo === 'expedicion';
          const d = item.datos;
          return (
            <div
              key={`${item.tipo}-${d.id}`}
              className="card"
              onClick={() => navigate(esExpedicion ? `/expediciones/${d.id}` : `/lotes/${d.id}`)}
              style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', gap: 12, flexWrap: 'wrap' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {esExpedicion ? <Truck size={17} className="text-tertiary" /> : <Package size={17} className="text-tertiary" />}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <IdTag prefix={esExpedicion ? 'Expedicion' : 'Lote'} value={d.id} />
                    {!esExpedicion && d.grupo && <Badge tono="gray">{d.grupo}</Badge>}
                  </div>
                  <span className="text-secondary" style={{ fontSize: 12 }}>
                    {esExpedicion ? `${d.agencia_nombre} · ${d.num_lotes} lotes · ${d.bultos_totales} bultos` : `${d.num_albaranes} albaranes · ${d.bultos} bultos`}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="text-secondary" style={{ fontSize: 12 }}>
                  {new Date(item.fecha).toLocaleDateString('es-ES')}
                </span>
                {esExpedicion ? (
                  <Badge tono={d.estado === 'enviada' ? 'green' : 'amber'}>{d.estado === 'enviada' ? 'Enviada' : 'Cerrada'}</Badge>
                ) : (
                  <Badge tono="gray">Cerrado</Badge>
                )}
                {esExpedicion && d.estado === 'cerrada' && puedeModificar && (
                  <button onClick={(e) => { e.stopPropagation(); setModal({ tipo: 'marcarEnviada', expedicion: d }); }}>
                    Marcar enviada
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* cambios en los datos del cliente */}
      <div style={{ marginTop: 28 }}>
        <button className="ghost" onClick={verCambios} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <History size={15} /> {cambios ? 'Ocultar cambios en los datos' : 'Ver cambios en los datos del cliente'}
        </button>
        {cambios && (
          <div className="card" style={{ padding: '6px 18px', marginTop: 8 }}>
            <Historial movimientos={cambios} />
          </div>
        )}
      </div>

      {modal?.tipo === 'editarFicha' && (
        <ClienteFormModal cliente={cliente} campanaNombre={cliente.campana_nombre} onClose={() => setModal(null)} onSuccess={cerrarModal} />
      )}
      {modal?.tipo === 'revisarFicha' && (
        <ClienteFormModal cliente={cliente} campanaNombre={cliente.campana_nombre} confirmar onClose={() => setModal(null)} onSuccess={cerrarModal} />
      )}
      {modal?.tipo === 'direccion' && (
        <DireccionModal cliente={cliente} direccion={modal.direccion} onClose={() => setModal(null)} onSuccess={cerrarModal} />
      )}
      {modal?.tipo === 'altaAlbaran' && <AltaAlbaranModal cliente={cliente} onClose={() => setModal(null)} onSuccess={cerrarModal} />}
      {modal?.tipo === 'abrirLote' && <AbrirLoteModal cliente={cliente} onClose={() => setModal(null)} onSuccess={cerrarModal} />}
      {modal?.tipo === 'cerrarLote' && <CerrarLoteModal lote={modal.lote} cliente={cliente} onClose={() => setModal(null)} onSuccess={cerrarModal} />}
      {modal?.tipo === 'crearExpedicion' && <CrearExpedicionModal cliente={cliente} onClose={() => setModal(null)} onSuccess={cerrarModal} />}
      {modal?.tipo === 'marcarEnviada' && <MarcarEnviadaModal expedicion={modal.expedicion} onClose={() => setModal(null)} onSuccess={cerrarModal} />}
      {modal?.tipo === 'devolucion' && <DevolucionModal cliente={cliente} onClose={() => setModal(null)} />}
      {modal?.tipo === 'cartel' && <CartelModal cliente={cliente} onGenerar={(obs) => abrirCartel(cliente.nombre, cliente.calendario_notas, cliente.telefono, cliente.poblacion, obs)} onClose={() => setModal(null)} />}
    </div>
  );
}
