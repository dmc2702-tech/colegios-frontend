// Piezas reutilizadas en las vistas de detalle de lote y expedicion.

export function Dato({ label, children }) {
  return (
    <div>
      <div className="text-secondary" style={{ fontSize: 12 }}>{label}</div>
      <div style={{ fontWeight: 500, fontSize: 14 }}>{children}</div>
    </div>
  );
}

export function Historial({ movimientos }) {
  if (!movimientos || movimientos.length === 0) {
    return <div className="text-secondary">Sin movimientos registrados.</div>;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {[...movimientos].reverse().map((m) => (
        <div key={m.id} style={{ display: 'flex', gap: 10, fontSize: 13, padding: '8px 0', borderTop: '1px solid var(--color-border)' }}>
          <span className="text-tertiary" style={{ minWidth: 80, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            {new Date(m.creado_en).toLocaleDateString('es-ES')}
          </span>
          <span className="text-secondary" style={{ minWidth: 100 }}>{m.usuario_nombre || '-'}</span>
          <span style={{ flex: 1 }}>
            {m.accion}
            {m.observacion && <span className="text-tertiary"> · {m.observacion}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}
