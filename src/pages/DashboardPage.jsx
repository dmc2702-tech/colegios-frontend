import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronRight } from 'lucide-react';
import { clientesApi } from '../api/clientes';
import Badge from '../components/Badge';

const UMBRAL_MUY_URGENTE = 3;
const UMBRAL_URGENTE = 10;

function diasRestantes(fechaLimite) {
  if (!fechaLimite) return null;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fecha = new Date(fechaLimite);
  return Math.round((fecha - hoy) / (1000 * 60 * 60 * 24));
}

function fechaCorta(fechaLimite) {
  if (!fechaLimite) return null;
  return new Date(fechaLimite).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('urgente');

  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    setCargando(true);
    setError('');
    try {
      const datos = await clientesApi.listar({ todos: 1 });
      setClientes(datos);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  const visibles = useMemo(() => {
    let lista = clientes;

    if (busqueda.trim()) {
      lista = lista.filter((c) => c.nombre.toLowerCase().includes(busqueda.toLowerCase()) || (c.codigo_cliente || '').toLowerCase().includes(busqueda.toLowerCase()));
    } else {
      // sin busqueda activa: ocultar clientes que no tienen nada pendiente, para no saturar el panel
      lista = lista.filter((c) => c.lotesAbiertos > 0 || c.lotesCerrados > 0 || c.expedicionesSinEnviar > 0);
    }

    if (orden === 'urgente') {
      lista = [...lista].sort((a, b) => {
        const da = diasRestantes(a.fecha_limite);
        const db = diasRestantes(b.fecha_limite);
        if (da === null) return 1;
        if (db === null) return -1;
        return da - db;
      });
    } else if (orden === 'pendiente') {
      lista = [...lista].sort(
        (a, b) =>
          (b.lotesAbiertos + b.lotesCerrados + b.expedicionesSinEnviar) -
          (a.lotesAbiertos + a.lotesCerrados + a.expedicionesSinEnviar)
      );
    } else {
      lista = [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre));
    }
    return lista;
  }, [clientes, busqueda, orden]);

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
          <input
            type="text"
            placeholder="Buscar por nombre o codigo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ width: '100%', paddingLeft: 32 }}
          />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className={orden === 'urgente' ? 'primary' : ''} onClick={() => setOrden('urgente')}>Mas urgente</button>
          <button className={orden === 'pendiente' ? 'primary' : ''} onClick={() => setOrden('pendiente')}>Mas pendiente</button>
          <button className={orden === 'az' ? 'primary' : ''} onClick={() => setOrden('az')}>A-Z</button>
        </div>
      </div>

      {cargando && <div className="text-secondary">Cargando clientes...</div>}
      {error && <div style={{ color: 'var(--color-danger-text)' }}>{error}</div>}

      {!cargando && !error && visibles.length === 0 && (
        <div className="card" style={{ padding: 32, textAlign: 'center' }}>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>No queda nada pendiente</div>
          <div className="text-secondary" style={{ fontSize: 13 }}>
            Todos los clientes con movimiento estan al dia. Los que ya tienen todo enviado no aparecen aqui.
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {visibles.map((c) => {
          const dias = diasRestantes(c.fecha_limite);
          let bg = 'var(--color-bg-elevated)';
          let plazoTexto = c.fecha_limite ? `entrega ${fechaCorta(c.fecha_limite)}` : 'sin fecha limite';
          if (dias !== null) {
            if (dias <= UMBRAL_MUY_URGENTE) bg = 'var(--row-muy-urgente-bg)';
            else if (dias <= UMBRAL_URGENTE) bg = 'var(--row-urgente-bg)';
            plazoTexto += dias < 0 ? ' · plazo superado' : dias === 0 ? ' · hoy' : ` · en ${dias} dias`;
          }

          return (
            <div
              key={c.id}
              className="card"
              onClick={() => navigate(`/clientes/${c.id}`)}
              style={{
                background: bg, padding: '12px 16px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 170 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 18, color: 'var(--color-text-secondary)' }}>{c.codigo_cliente || 's/c'}</span>
                  <span style={{ fontWeight: 500, fontSize: 15 }}>{c.nombre}</span>
                  <Badge tono="gray">{c.tipo === 'ampa' ? 'AMPA' : 'Colegio'}</Badge>
                </div>
                <span style={{ fontSize: 12 }}>{c.direccion_calle}, {c.codigo_postal} {c.poblacion} ({c.provincia})</span>
                <span className="text-secondary" style={{ fontSize: 12 }}>{plazoTexto}</span>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <Badge tono={c.lotesAbiertos > 0 ? 'teal' : 'gray'}>{c.lotesAbiertos} abiertos</Badge>
                <Badge tono={c.lotesCerrados > 0 ? 'amber' : 'gray'}>{c.lotesCerrados} cerrados</Badge>
                <Badge tono={c.expedicionesSinEnviar > 0 ? 'coral' : 'gray'}>{c.expedicionesSinEnviar} sin enviar</Badge>
              </div>

              <ChevronRight size={18} className="text-tertiary" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
