import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await login(email, password);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)' }}>
      <form onSubmit={handleSubmit} className="card" style={{ width: 340, padding: '32px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span style={{
            width: 34, height: 34, borderRadius: 8, background: 'var(--color-accent)',
            color: 'var(--color-accent-text)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Package size={18} />
          </span>
          <div>
            <h1 style={{ fontSize: 17 }}>Control logistico</h1>
            <div className="text-tertiary" style={{ fontSize: 12 }}>Distribucion a colegios</div>
          </div>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Email</span>
          <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Contrasena</span>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        {error && (
          <div style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger-text)', padding: '8px 10px', borderRadius: 6, fontSize: 13 }}>
            {error}
          </div>
        )}

        <button type="submit" className="primary" disabled={cargando}>
          {cargando ? 'Entrando...' : 'Entrar'}
        </button>

        <div className="text-tertiary" style={{ fontSize: 12, textAlign: 'center' }}>
          ¿Olvidaste la contrasena? Pidele al administrador que te la restablezca.
        </div>
      </form>
    </div>
  );
}
