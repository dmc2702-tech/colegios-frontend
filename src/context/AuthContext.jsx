import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authApi } from '../api/auth';
const AuthContext = createContext(null);
function leerUsuarioGuardado() {
  try {
    const raw = localStorage.getItem('colegios_usuario');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    const tokenGuardado = localStorage.getItem('colegios_token');
    if (urlToken && !tokenGuardado) {
      localStorage.setItem('colegios_token', urlToken);
      fetch('https://danimercadal.info/api/proyectos/colegios/validar', {
        headers: { 'Authorization': `Bearer ${urlToken}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.usuario) {
            const rolPortal = data.proyecto?.rol;
            const u = { ...data.usuario, rol: rolPortal };
            setUsuario(u);
            localStorage.setItem('colegios_usuario', JSON.stringify(u));
          }
          setLoading(false);
        })
        .catch(err => {
          console.error('Error validando token:', err);
          setLoading(false);
        });
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (!tokenGuardado && !urlToken) {
      window.location.href = 'https://danimercadal.info';
    } else {
      setLoading(false);
    }
  }, []);
  const login = useCallback(async (email, password) => {
    const { token, usuario: u } = await authApi.login(email, password);
    localStorage.setItem('colegios_token', token);
    localStorage.setItem('colegios_usuario', JSON.stringify(u));
    setUsuario(u);
  }, []);
  const logout = useCallback(() => {
    localStorage.removeItem('colegios_token');
    localStorage.removeItem('colegios_usuario');
    setUsuario(null);
    window.location.href = 'https://danimercadal.info';
  }, []);
  const esAdmin = usuario?.rol === 'admin';
  const puedeModificar = usuario?.rol === 'editor' || esAdmin;
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
      }}>
        <p>Redirigiendo...</p>
      </div>
    );
  }
  return (
    <AuthContext.Provider value={{ usuario, login, logout, esAdmin, puedeModificar }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
