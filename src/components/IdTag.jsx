// Elemento de firma visual: numero de lote/expedicion/albaran con estilo
// de "etiqueta de envio" (borde discontinuo + tipografia monoespaciada).
export default function IdTag({ prefix, value }) {
  return (
    <span className="id-tag">
      {prefix} {value}
    </span>
  );
}
