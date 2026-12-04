// Insignia de categoria/estado. Mismo significado de color en toda la app:
// teal = lotes abiertos, amber = lotes cerrados pendientes, coral = expediciones
// sin enviar, pink = multi-cliente, green = enviada/activo, gray = neutro/cero.
export default function Badge({ tono = 'gray', children, icon: Icon }) {
  return (
    <span className={`badge badge-${tono}`}>
      {Icon && <Icon size={12} strokeWidth={2.4} />}
      {children}
    </span>
  );
}
