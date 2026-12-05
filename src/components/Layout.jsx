import { NavLink, Outlet } from 'react-router-dom';
import { Package, LayoutGrid, Search, ShieldCheck, Sun, Moon, LogOut, CalendarRange } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useCampana } from '../context/CampanaContext';
import './Layout.css';

function Iniciales(nombre = '') {
  return nombre
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

const ROL_LABEL = {
  viewer: 'Consulta',
  editor: 'Modificacion',
  admin: 'Administrador',
};

export default function Layout() {
  const { usuario, logout, esAdmin, puedeModificar } = useAuth();
  const { tema, toggleTema } = useTheme();
  const { campanas, campanaId, actualId, esActual, campana, setCampanaId } = useCampana();

  return (
    <div className="layout">
      <aside className="layout-sidebar">
        <div className="layout-brand">
          <span className="layout-brand-icon"><Package size={16} /></span>
          Colegios
        </div>

        <nav className="layout-nav">
          <NavLink to="/" className={({ isActive }) => `layout-nav-link${isActive ? ' active' : ''}`}>
            <LayoutGrid size={17} /> Panel principal
          </NavLink>
          <NavLink to="/reclamaciones" className={({ isActive }) => `layout-nav-link${isActive ? ' active' : ''}`}>
            <Search size={17} /> Reclamaciones
          </NavLink>
          {puedeModificar && (
            <NavLink to="/administracion" className={({ isActive }) => `layout-nav-link${isActive ? ' active' : ''}`}>
              <ShieldCheck size={17} /> Administracion
            </NavLink>
          )}
        </nav>

        <div className="layout-sidebar-footer">
          <button className="ghost" onClick={toggleTema} style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-start' }}>
            {tema === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            {tema === 'dark' ? 'Tema claro' : 'Tema oscuro'}
          </button>
        </div>
      </aside>

      <div className="layout-main">
        <header className="layout-topbar">
          <label className="layout-campana" title="Campaña que estás viendo">
            <CalendarRange size={16} />
            Campaña
            <select value={campanaId} onChange={(e) => setCampanaId(e.target.value)}>
              {campanas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}{c.id === actualId ? ' (actual)' : ''}
                </option>
              ))}
            </select>
          </label>
          <div className="layout-user">
            <div className="layout-user-avatar">{Iniciales(usuario?.nombre)}</div>
            <div>
              <div style={{ fontWeight: 500 }}>{usuario?.nombre}</div>
              <div className="text-tertiary" style={{ fontSize: 12 }}>
                {ROL_LABEL[usuario?.rol] || usuario?.rol}
              </div>
            </div>
            <button className="ghost" title="Cerrar sesion" onClick={logout}>
              <LogOut size={16} />
            </button>
          </div>
        </header>

        <main className="layout-content">
          {!esActual && (
            <div className="aviso" style={{ marginBottom: 20 }}>
              Estás viendo la campaña {campana?.nombre}, que no es la actual. Aquí no se abren lotes ni se dan de alta albaranes.
              <button onClick={() => setCampanaId(actualId)}>Volver a la actual</button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
