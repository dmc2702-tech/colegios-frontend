import { useState } from 'react';
import Modal from '../Modal';
import { usuariosApi } from '../../api/usuarios';

export default function ResetPasswordModal({ usuario, onClose, onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await usuariosApi.resetPassword(usuario.id, password);
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal titulo={`Restablecer contrasena de ${usuario.nombre}`} onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>Nueva contrasena</span>
          <input type="password" required minLength={8} autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Restablecer'}</button>
        </div>
      </form>
    </Modal>
  );
}
