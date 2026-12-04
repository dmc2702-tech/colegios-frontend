# Frontend - Logistica de distribucion de libros a colegios

React + Vite. Interfaz para el backend de control logistico (albaran -> lote -> expedicion).

## Desarrollo local

```bash
npm install
cp .env.example .env   # ajusta VITE_API_URL si el backend no esta en localhost:3002
npm run dev             # http://localhost:5173
```

## Estructura

```
src/
  api/          un fichero por recurso, todos pasan por client.js (fetch + JWT)
  context/      AuthContext (sesion, rol) y ThemeContext (claro/oscuro)
  components/   piezas reutilizables (Badge, IdTag, Layout, Modal...) y modals/
  pages/        una pagina por ruta (panel principal, ficha de cliente,
                 detalle de lote/expedicion, reclamaciones, administracion)
  styles/        global.css con las variables de diseño (colores, tipografia)
```

## Build de produccion

```bash
npm run build      # genera dist/
```

## Despliegue en el VPS (Ionos), igual que el portal de devoluciones

```bash
# en local o en el propio VPS:
npm install
echo "VITE_API_URL=https://colegios.danimercadal.info" > .env
npm run build

# subir el contenido de dist/ a, por ejemplo, /var/www/colegios/frontend
```

Configura nginx para servir `dist/` como estatico en `colegios.danimercadal.info`
y hacer proxy de `/api` hacia el backend (puerto 3002), siguiendo el mismo
patron que ya usas para `devoluciones.danimercadal.info`.

## Notas de diseño

- Sistema de color y tipografia centralizado en `src/styles/global.css`
  (variables CSS, tema claro/oscuro automatico segun preferencia del sistema
  y guardado en `localStorage`).
- El mismo significado de color se mantiene en toda la app: teal = lotes
  abiertos, ambar = lotes cerrados pendientes de expedicion, coral =
  expediciones sin enviar, pink = multi-cliente, verde = enviada.
- Los numeros de lote/expedicion/albaran usan un estilo de "etiqueta de
  envio" (borde discontinuo + tipografia monoespaciada) como elemento
  visual distintivo de toda la aplicacion.
- El panel principal oculta por defecto los clientes sin nada pendiente;
  al buscar por nombre se muestran tambien esos clientes (para poder
  encontrar y dar de alta el primer albaran de un cliente recien creado).

## Pendiente para una siguiente fase

- Vista de detalle al hacer clic en una fila de historial ya existe para
  lotes y expediciones; falta paginacion si el historial de un cliente
  crece mucho durante la campana.
- Edicion de agencias existentes (de momento solo alta).
