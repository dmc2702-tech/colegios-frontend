import { useState } from 'react';
import { Printer } from 'lucide-react';
import Modal from '../Modal';

/**
 * Ventanita que sale antes de imprimir (etiquetas de lote, justificante):
 * deja escribir una observación, la guarda (si se puede modificar y ha cambiado) y luego imprime.
 * - valorInicial: la observación guardada la última vez (sale ya rellenada).
 * - guardar(texto): guarda la observación en el servidor.
 * - imprimir(): abre el documento.
 */
export default function ObservacionImprimirModal({
  titulo, etiqueta, valorInicial, maxLength, puedeModificar, guardar, imprimir, onClose, onGuardada,
}) {
  const [texto, setTexto] = useState(valorInicial || '');
  const [error, setError] = useState('');
  const [trabajando, setTrabajando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setTrabajando(true);
    setError('');
    try {
      const limpio = texto.trim();
      if (puedeModificar && limpio !== (valorInicial || '').trim()) {
        await guardar(limpio);
        onGuardada?.(limpio || null);
      }
      await imprimir();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setTrabajando(false);
    }
  }

  return (
    <Modal titulo={titulo} onClose={onClose} width={440}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="text-secondary" style={{ fontSize: 13 }}>{etiqueta} (opcional)</span>
          <textarea
            rows={3}
            autoFocus
            value={texto}
            maxLength={maxLength}
            disabled={!puedeModificar}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={puedeModificar ? 'Se imprimirá tal cual. Déjalo vacío si no hace falta.' : 'Sin observación'}
          />
          <span className="text-tertiary" style={{ fontSize: 12, alignSelf: 'flex-end' }}>
            {texto.length} / {maxLength}
          </span>
        </label>
        {puedeModificar ? (
          <div className="text-tertiary" style={{ fontSize: 12 }}>
            Se guarda y la próxima vez saldrá ya escrita.
          </div>
        ) : (
          <div className="text-tertiary" style={{ fontSize: 12 }}>
            Solo un editor o administrador puede cambiar la observación.
          </div>
        )}

        {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary" disabled={trabajando} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Printer size={15} /> {trabajando ? 'Generando...' : 'Generar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
