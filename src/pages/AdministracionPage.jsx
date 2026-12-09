import { useEffect, useState } from 'react';
import { Plus, Truck, Users as UsersIcon, Building, AlertTriangle, KeyRound, Trash2, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usuariosApi } from '../api/usuarios';
import { clientesApi } from '../api/clientes';
import { agenciasApi } from '../api/agencias';
import { lotesApi } from '../api/lotes';
import Badge from '../components/Badge';
import IdTag from '../components/IdTag';
import NuevoUsuarioModal from '../components/modals/NuevoUsuarioModal';
import ResetPasswordModal from '../components/modals/ResetPasswordModal';
import ClienteFormModal from '../components/modals/ClienteFormModal';
import DireccionesClienteModal from '../components/modals/DireccionesClienteModal';
import { textoDireccion } from '../utils/direcciones';
import { useCampana } from '../context/CampanaContext';
import BorradoPanel from '../components/BorradoPanel';

// Para buscar sin importar mayúsculas ni acentos
function normalizar(t) {
  return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

const ROL_TONO = { admin: 'coral', editor: 'teal', viewer: 'gray' };
const ROL_LABEL = { admin: 'Administrador', editor: 'Modificacion', viewer: 'Consulta' };

export default function AdministracionPage() {
  const { esAdmin } = useAuth();
  const [tab, setTab] = useState('clientes');

  return (
    <div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        <button className={tab === 'clientes' ? 'primary' : ''} onClick={() => setTab('clientes')} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <Building size={15} /> Clientes
        </button>
        <button className={tab === 'agencias' ? 'primary' : ''} onClick={() => setTab('agencias')} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <Truck size={15} /> Agencias
        </button>
        {esAdmin && (
          <>
            <button className={tab === 'usuarios' ? 'primary' : ''} onClick={() => setTab('usuarios')} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <UsersIcon size={15} /> Usuarios
            </button>
            <button className={tab === 'excepciones' ? 'primary' : ''} onClick={() => setTab('excepciones')} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <AlertTriangle size={15} /> Excepciones
            </button>
            <button className={tab === 'borrado' ? 'primary' : ''} onClick={() => setTab('borrado')} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <Trash2 size={15} /> Borrado
            </button>
          </>
        )}
      </div>

      {tab === 'clientes' && <TabClientes />}
      {tab === 'agencias' && <TabAgencias />}
      {tab === 'usuarios' && esAdmin && <TabUsuarios />}
      {tab === 'excepciones' && esAdmin && <TabExcepciones />}
      {tab === 'borrado' && esAdmin && <BorradoPanel />}
    </div>
  );
}

function TabClientes() {
  const [clientes, setClientes] = useState([]);
  const [modal, setModal] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const { campanaId, campana } = useCampana();

  useEffect(() => { cargar(); }, [campanaId]);
  function cargar() { clientesApi.listar({ incluir_sin_ficha: 1 }).then(setClientes); }

  const termino = normalizar(busqueda);
  const visibles = termino
    ? clientes.filter((c) => normalizar(c.nombre).includes(termino) || normalizar(c.codigo_cliente).includes(termino))
    : clientes;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <span className="text-secondary" style={{ fontSize: 13 }}>
          Todos los clientes activos. Los datos son de su ficha de la campaña {campana?.nombre}.
        </span>
        <button className="primary" onClick={() => setModal({ tipo: 'nuevo' })} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <Plus size={15} /> Nuevo cliente
        </button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 420 }}>
          <Search size={15} className="text-tertiary" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o código ERP..."
            style={{ width: '100%', paddingLeft: 32 }}
          />
        </div>
        <span className="text-tertiary" style={{ fontSize: 12 }}>
          {termino ? `${visibles.length} de ${clientes.length}` : `${clientes.length} clientes`}
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {termino && visibles.length === 0 && (
          <div className="text-secondary" style={{ fontSize: 13 }}>Ningún cliente coincide con «{busqueda.trim()}».</div>
        )}
        {visibles.map((c) => (
          <div key={c.id} className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 500, fontSize: 14 }}>{c.nombre}</span>
                <Badge tono="gray">{c.tipo === 'ampa' ? 'AMPA' : 'Colegio'}</Badge>
                {c.ficha_estado === 'pendiente' && <Badge tono="amber">Ficha pendiente</Badge>}
                {!c.tiene_ficha && <Badge tono="gray">Sin ficha en {campana?.nombre}</Badge>}
              </div>
              <span className="text-secondary" style={{ fontSize: 12 }}>
                {c.codigo_cliente ? `Codigo ERP: ${c.codigo_cliente}` : 'Sin codigo ERP'}
                {c.calendario_notas ? ` · ${c.calendario_notas}` : ''}
              </span>
              {c.direccion_calle || c.poblacion ? (
                <div className="text-tertiary" style={{ fontSize: 12 }}>
                  {textoDireccion({ calle: c.direccion_calle, codigo_postal: c.codigo_postal, poblacion: c.poblacion, provincia: c.provincia })}
                </div>
              ) : null}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => setModal({ tipo: 'direcciones', cliente: c })}>Direcciones</button>
              <button onClick={() => setModal({ tipo: 'editar', cliente: c })}>Editar</button>
            </div>
          </div>
        ))}
      </div>

      {modal?.tipo === 'nuevo' && <ClienteFormModal onClose={() => setModal(null)} onSuccess={() => { setModal(null); cargar(); }} />}
      {modal?.tipo === 'direcciones' && (
        <DireccionesClienteModal cliente={modal.cliente} campanaNombre={campana?.nombre} onClose={() => { setModal(null); cargar(); }} />
      )}
      {modal?.tipo === 'editar' && <ClienteFormModal cliente={modal.cliente} campanaNombre={campana?.nombre} onClose={() => setModal(null)} onSuccess={() => { setModal(null); cargar(); }} />}
    </div>
  );
}

function TabAgencias() {
  const [agencias, setAgencias] = useState([]);
  const [nombre, setNombre] = useState('');
  const [esLocal, setEsLocal] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { cargar(); }, []);
  function cargar() { agenciasApi.listar().then(setAgencias); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await agenciasApi.crear({ nombre, es_local: esLocal });
      setNombre(''); setEsLocal(false);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="card" style={{ padding: '14px 18px', display: 'flex', gap: 10, alignItems: 'flex-end', marginBottom: 16, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Nueva agencia</span>
          <input required value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre de la agencia" />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, paddingBottom: 8 }}>
          <input type="checkbox" checked={esLocal} onChange={(e) => setEsLocal(e.target.checked)} style={{ width: 'auto' }} />
          <span style={{ fontSize: 13 }}>Es la agencia local (etiquetas propias)</span>
        </label>
        <button type="submit" className="primary">Anadir</button>
        {error && <span style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</span>}
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {agencias.map((a) => (
          <div key={a.id} className="card" style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontWeight: 500, fontSize: 14 }}>{a.nombre}</span>
            {a.es_local ? <Badge tono="teal">Agencia local</Badge> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function TabUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [modal, setModal] = useState(null);

  useEffect(() => { cargar(); }, []);
  function cargar() { usuariosApi.listar().then(setUsuarios); }

  async function toggleActivo(u) {
    await usuariosApi.editar(u.id, { activo: u.activo ? 0 : 1 });
    cargar();
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <button className="primary" onClick={() => setModal({ tipo: 'nuevo' })} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <Plus size={15} /> Nuevo usuario
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {usuarios.map((u) => (
          <div key={u.id} className="card" style={{ padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, opacity: u.activo ? 1 : 0.55 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--color-bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600 }}>
                {u.nombre.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{u.nombre}</div>
                <div className="text-secondary" style={{ fontSize: 12 }}>{u.email}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Badge tono={ROL_TONO[u.rol]}>{ROL_LABEL[u.rol]}</Badge>
              {!u.activo && <span className="text-tertiary" style={{ fontSize: 11 }}>inactivo</span>}
              <button onClick={() => setModal({ tipo: 'reset', usuario: u })} title="Restablecer contrasena"><KeyRound size={14} /></button>
              <button onClick={() => toggleActivo(u)}>{u.activo ? 'Desactivar' : 'Activar'}</button>
            </div>
          </div>
        ))}
      </div>

      {modal?.tipo === 'nuevo' && <NuevoUsuarioModal onClose={() => setModal(null)} onSuccess={() => { setModal(null); cargar(); }} />}
      {modal?.tipo === 'reset' && <ResetPasswordModal usuario={modal.usuario} onClose={() => setModal(null)} onSuccess={() => setModal(null)} />}
    </div>
  );
}

function TabExcepciones() {
  const [numero, setNumero] = useState('');
  const [lote, setLote] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [reabriendo, setReabriendo] = useState(false);

  async function buscar(e) {
    e.preventDefault();
    setError(''); setMensaje(''); setLote(null);
    try {
      // Busca el lote por su número en cualquier campaña
      if (!/^\d+$/.test(numero.trim())) { setError('Escribe solo el numero del lote'); return; }
      setLote(await lotesApi.obtener(numero.trim()));
    } catch (err) {
      setError(err.message === 'Lote no encontrado' ? 'No se ha encontrado ningun lote con ese numero' : err.message);
    }
  }

  async function reabrir() {
    setReabriendo(true);
    try {
      await lotesApi.reabrir(lote.id, 'Reapertura desde administracion');
      setLote(await lotesApi.obtener(lote.id));
      setMensaje('Lote reabierto correctamente. Ahora puedes modificar los albaranes desde la página de detalle.');
    } catch (err) {
      setError(err.message);
    } finally {
      setReabriendo(false);
    }
  }

  async function eliminar() {
    if (!window.confirm(`¿Eliminar definitivamente el lote ${lote.id}? Esta accion no se puede deshacer.`)) return;
    try {
      await lotesApi.eliminar(lote.id);
      setMensaje('Lote eliminado.');
      setLote(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <p className="text-secondary" style={{ marginBottom: 16, fontSize: 13 }}>
        Estas acciones solo estan disponibles para el rol administrador y quedan registradas en el historial.
      </p>

      <form onSubmit={buscar} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Numero de lote..." />
        <button type="submit" className="primary">Buscar</button>
      </form>

      {error && <div style={{ color: 'var(--color-danger-text)', marginBottom: 12 }}>{error}</div>}
      {mensaje && <div style={{ color: 'var(--color-success-text)', marginBottom: 12 }}>{mensaje}</div>}

      {lote && (
        <div className="card" style={{ background: 'var(--color-bg-secondary)', border: 'none', padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <IdTag prefix="Lote" value={lote.id} />
            <Badge tono={lote.estado === 'cerrado' ? 'gray' : 'amber'}>{lote.estado === 'cerrado' ? 'Cerrado' : 'Abierto'}</Badge>
            <span className="text-secondary" style={{ fontSize: 13 }}>{lote.cliente_nombre} {lote.grupo ? `· ${lote.grupo}` : ''}</span>
            {lote.campana_nombre && <Badge tono="gray">Campaña {lote.campana_nombre}</Badge>}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {lote.estado === 'cerrado' && <button onClick={reabrir}>Reabrir lote</button>}
            <button className="danger" onClick={eliminar}>Eliminar registro</button>
          </div>
        </div>
      )}
    </div>
  );
}
