import { useEffect, useState } from 'react';
import Modal from '../Modal';
import DireccionesPanel from '../DireccionesPanel';
import { direccionesApi } from '../../api/direcciones';

// Direcciones de un cliente desde Administración (campaña elegida arriba).
export default function DireccionesClienteModal({ cliente, campanaNombre, onClose }) {
  const [direcciones, setDirecciones] = useState(null);
  const [error, setError] = useState('');

  function cargar() {
    direccionesApi.listar(cliente.id).then(setDirecciones).catch((err) => setError(err.message));
  }
  useEffect(cargar, [cliente.id]);

  return (
    <Modal titulo={`Direcciones · ${cliente.nombre}`} onClose={onClose} width={620}>
      <div className="text-secondary" style={{ fontSize: 13 }}>
        Direcciones de entrega de la campaña {campanaNombre}.
        {cliente.tiene_ficha === false && ' Este cliente aún no tiene ficha este año: al añadir una dirección se crea, copiando la del último año.'}
      </div>
      {error && <div style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>{error}</div>}
      {direcciones && (
        <DireccionesPanel clienteId={cliente.id} direcciones={direcciones} puedeModificar onCambio={cargar} titulo={false} />
      )}
    </Modal>
  );
}
