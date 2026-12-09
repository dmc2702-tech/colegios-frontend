# Colegios (frontend) — guía para Claude

La guía completa del proyecto (backend y frontend juntos) está en el repositorio del backend:

@../colegios-backend_github/CLAUDE.md

Recordatorio rápido del frontend:
- Para publicar hay que compilar en el PC (`npm run build` con el `.env` de producción) y subir
  `src` **y** `dist`: el VPS solo sirve `dist/`, no compila.
- `.env` y `.env.development.local` no van en git.
