// Texto de una línea para una dirección de entrega (tabla direcciones_entrega).
export function textoDireccion(d) {
  if (!d) return '';
  const lugar = [d.codigo_postal, d.poblacion].filter(Boolean).join(' ');
  let texto = [d.calle, lugar].filter(Boolean).join(', ');
  if (d.provincia) texto += ` (${d.provincia})`;
  return texto || 'Sin calle ni población';
}
