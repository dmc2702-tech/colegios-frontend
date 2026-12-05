import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { reclamacionesApi } from '../api/reclamaciones';
import { expedicionesApi } from '../api/expediciones';
import { api } from '../api/client';
import Badge from '../components/Badge';
import IdTag from '../components/IdTag';
import { Historial } from '../components/DetalleComunes';
import { useCampana } from '../context/CampanaContext';

export default function ReclamacionesPage() {
  const { setCampanaId } = useCampana();
  const [texto, setTexto] = useState('');
  const [resultados, setResultados] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('reclamaciones'); // 'reclamaciones' o 'expediciones'
  
  // Estado para búsqueda de expediciones
  const [expNumero, setExpNumero] = useState('');
  const [expDesde, setExpDesde] = useState('');
  const [expHasta, setExpHasta] = useState('');
  const [resultadosExp, setResultadosExp] = useState(null);
  const [buscandoExp, setBuscandoExp] = useState(false);
  const [errorExp, setErrorExp] = useState('');

  async function handleBuscarExpedicion(tipo) {
    setErrorExp('');
    setBuscandoExp(true);
    
    try {
      let datos;
      if (tipo === 'numero') {
        if (!expNumero.trim()) {
          setErrorExp('Ingresa un número de expedición');
          setBuscandoExp(false);
          return;
        }
        datos = await api.get(`/api/expediciones/buscar/numero/${expNumero}`);
        setResultadosExp([datos]);
      } else if (tipo === 'fecha') {
        if (!expDesde || !expHasta) {
          setErrorExp('Ingresa fecha desde y hasta');
          setBuscandoExp(false);
          return;
        }
        datos = await api.get('/api/expediciones/buscar/fecha', { desde: expDesde, hasta: expHasta });
        setResultadosExp(datos);
      }
    } catch (err) {
      setErrorExp(err.message || 'Error en la búsqueda');
      setResultadosExp(null);
    } finally {
      setBuscandoExp(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const numeros = texto.split(',').map((n) => n.trim()).filter(Boolean);
    if (numeros.length === 0) return;

    setBuscando(true);
    setError('');
    try {
      const datos = await reclamacionesApi.buscar(numeros);
      setResultados(datos);
    } catch (err) {
      setError(err.message);
    } finally {
      setBuscando(false);
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        <button 
          className={tab === 'reclamaciones' ? 'primary' : ''} 
          onClick={() => setTab('reclamaciones')}
          style={{ padding: '8px 16px', borderRadius: '6px' }}
        >
          Reclamaciones
        </button>
        <button 
          className={tab === 'expediciones' ? 'primary' : ''} 
          onClick={() => setTab('expediciones')}
          style={{ padding: '8px 16px', borderRadius: '6px' }}
        >
          Expediciones
        </button>
      </div>

      {tab === 'reclamaciones' && (
        <>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
              <input
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Albaranes separados por comas: 40/0001 o solo 0001..."
                style={{ width: '100%', paddingLeft: 32 }}
              />
            </div>
            <button type="submit" className="primary" disabled={buscando}>{buscando ? 'Buscando...' : 'Buscar'}</button>
          </form>
          <div className="text-tertiary" style={{ fontSize: 12, marginTop: -16, marginBottom: 20 }}>
            Busca en todas las campañas. Sin serie (0001) encuentra todas las series con ese número.
          </div>
          {error && <div style={{ color: 'var(--color-danger-text)' }}>{error}</div>}
        </>
      )}

      {tab === 'expediciones' && (
        <>
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 8, flex: 1, minWidth: 300 }}>
              <input
                type="number"
                value={expNumero}
                onChange={(e) => setExpNumero(e.target.value)}
                placeholder="Número de expedición..."
                style={{ flex: 1 }}
              />
              <button className="primary" onClick={() => handleBuscarExpedicion('numero')} disabled={buscandoExp}>
                {buscandoExp ? 'Buscando...' : 'Buscar'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 20, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Desde</label>
              <input
                type="date"
                value={expDesde}
                onChange={(e) => setExpDesde(e.target.value)}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Hasta</label>
              <input
                type="date"
                value={expHasta}
                onChange={(e) => setExpHasta(e.target.value)}
              />
            </div>
            <button className="primary" onClick={() => handleBuscarExpedicion('fecha')} disabled={buscandoExp}>
              {buscandoExp ? 'Buscando...' : 'Buscar'}
            </button>
          </div>

          {errorExp && <div style={{ color: 'var(--color-danger-text)', marginBottom: 16 }}>{errorExp}</div>}

          {resultadosExp && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {resultadosExp.map((exp) => (
                <div key={exp.id} className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Link to={`/expediciones/${exp.id}`}>Expedición #{exp.id}</Link>
                      {exp.campana_nombre && <Badge tono="gray">Campaña {exp.campana_nombre}</Badge>}
                    </span>
                    <Badge tono={exp.estado === 'enviada' ? 'green' : 'amber'}>
                      {exp.estado === 'enviada' ? 'Enviada' : 'Cerrada'}
                    </Badge>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, fontSize: 13 }}>
                    <div>
                      <span style={{ color: 'var(--color-text-secondary)', fontSize: 11 }}>AGENCIA</span>
                      <div style={{ fontWeight: 500 }}>{exp.agencia_nombre}</div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--color-text-secondary)', fontSize: 11 }}>BULTOS</span>
                      <div style={{ fontWeight: 600, fontSize: 16 }}>{exp.bultos_totales}</div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--color-text-secondary)', fontSize: 11 }}>LOTES</span>
                      <div style={{ fontWeight: 500 }}>{exp.lotes_total || '-'}</div>
                    </div>
                    <div>
                      <span style={{ color: 'var(--color-text-secondary)', fontSize: 11 }}>ALBARANES</span>
                      <div style={{ fontWeight: 500 }}>{exp.albaranes_total}</div>
                    </div>
                  </div>

                  {exp.estado === 'enviada' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                      <div>
                        <span style={{ color: 'var(--color-text-secondary)', fontSize: 11 }}>FECHA ENVÍO</span>
                        <div>{new Date(exp.fecha_envio).toLocaleDateString('es-ES')}</div>
                      </div>
                      {exp.num_seguimiento && (
                        <div>
                          <span style={{ color: 'var(--color-text-secondary)', fontSize: 11 }}>Nº SEGUIMIENTO</span>
                          <div style={{ fontWeight: 500 }}>{exp.num_seguimiento}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {exp.clientes && exp.clientes.length > 0 && (
                    <div>
                      <span style={{ color: 'var(--color-text-secondary)', fontSize: 11 }}>CLIENTES</span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                        {exp.clientes.map((c) => (
                          <span key={c.id} style={{ fontSize: 13 }}>
                            <strong>{c.codigo || 's/c'}</strong> {c.nombre}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {resultados && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {resultados.map((r) => (
            <div key={r.numero}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <span style={{ fontWeight: 500, fontSize: 15 }}>Albaran {r.numero}</span>
                {r.trazabilidades.length > 1 && <Badge tono="pink">{r.trazabilidades.length} trazabilidades</Badge>}
              </div>

              {!r.encontrado && (
                <div className="card text-secondary" style={{ padding: '14px 18px' }}>
                  No se encontro ningun lote con este numero de albaran.
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {r.trazabilidades.map((t, i) => (
                  <div key={i} className="card" style={{ background: 'var(--color-bg-secondary)', border: 'none', padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <Link
                        to={`/clientes/${t.cliente.id}`}
                        onClick={() => { if (t.campana) setCampanaId(t.campana.id); }}
                        style={{ fontWeight: 500, fontSize: 14 }}
                      >
                        {t.cliente.nombre}
                      </Link>
                      <span className="text-secondary" style={{ fontSize: 13 }}>Albarán {t.albaran_numero}</span>
                      {t.campana && <Badge tono="gray">Campaña {t.campana.nombre}</Badge>}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Link to={`/lotes/${t.lote.id}`}><IdTag prefix="Lote" value={t.lote.id} /></Link>
                      {t.lote.grupo && <Badge tono="gray">{t.lote.grupo}</Badge>}
                      <Badge tono={t.lote.estado === 'cerrado' ? 'gray' : 'amber'}>{t.lote.estado === 'cerrado' ? 'Cerrado' : 'Abierto'}</Badge>
                    </div>

                    {t.expedicion ? (
                      <Link to={`/expediciones/${t.expedicion.id}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <IdTag prefix="Expedicion" value={t.expedicion.id} />
                        <span className="text-secondary" style={{ fontSize: 13 }}>{t.expedicion.agencia_nombre}</span>
                        <Badge tono={t.expedicion.estado === 'enviada' ? 'green' : 'amber'}>
                          {t.expedicion.estado === 'enviada' ? `Enviada ${new Date(t.expedicion.fecha_envio).toLocaleDateString('es-ES')}` : 'Cerrada'}
                        </Badge>
                      </Link>
                    ) : (
                      <span className="text-secondary" style={{ fontSize: 13 }}>Todavia sin expedicion asignada</span>
                    )}

                    <Historial movimientos={t.movimientos} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
