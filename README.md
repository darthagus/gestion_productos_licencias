# Gestión de productos y licencias

[![CI](https://github.com/darthagus/gestion_productos_licencias/actions/workflows/ci.yml/badge.svg)](https://github.com/darthagus/gestion_productos_licencias/actions/workflows/ci.yml)

Aplicación CRUD sencilla para gestionar productos y sus licencias.

- Backend: Node.js + Express con SQLite (better-sqlite3)
- Frontend: React + Vite
- Regla de permanencia: cualquier suscripción con fecha de vencimiento `2099-12-31` se considera “permanente”.

## Estructura del proyecto

```
├── backend/
│   ├── src/db.js            # Inicialización y esquema de la base de datos
│   └── src/server.js        # API Express con endpoints CRUD
├── frontend/
│   ├── src/App.jsx          # UI CRUD de productos y licencias
│   ├── src/App.css          # Estilos de la interfaz
│   └── vite.config.js       # Proxy de desarrollo y plugin React
└── .github/workflows/ci.yml # GitHub Actions (lint, build y chequeo de errores)
```

## Base de datos

Se utiliza SQLite por su simplicidad, portabilidad y cero configuración, ideal para un CRUD y despliegues ligeros. La librería `better-sqlite3` ofrece rendimiento y API síncrona muy clara.

Tablas:
- `productos`: `nombre` (Producto), `departamento`, `centro_coste (CC)`, `extra_fields` (JSON para extensiones futuras).
- `suscripciones`: `producto_id` (FK), `nombre_servicio`, `tipo`, `estado` (activa | cancelada | vencida | permanente), `fecha_inicio`, `fecha_vencimiento`, `coste`.

## API

Base URL: `http://localhost:4000/api`

- `GET /productos` — Lista productos con sus suscripciones.
- `POST /productos` — Crea un producto.
- `PUT /productos/:id` — Actualiza un producto.
- `DELETE /productos/:id` — Elimina un producto y sus suscripciones.
- `POST /productos/:id/suscripciones` — Añade una suscripción al producto.
- `PUT /suscripciones/:sid` — Actualiza una suscripción.
- `DELETE /suscripciones/:sid` — Elimina una suscripción.

Regla de permanencia:
- Si `estado` es `permanente`, la `fecha_vencimiento` se normaliza a `2099-12-31`.

## Desarrollo

Requisitos:
- Node.js 20+
- npm

Instalación:

```
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

Arranque en desarrollo:

```
# En una terminal
cd backend
npm run dev  # http://localhost:4000/

# En otra terminal
cd frontend
npm run dev  # http://localhost:5173/
```

## Scripts principales

Frontend:
- `npm run dev` — servidor de desarrollo Vite
- `npm run lint` — lint con ESLint
- `npm run build` — build de producción
- `npm run preview` — vista previa del build

Backend:
- `npm run dev` — servidor de desarrollo con nodemon
- `npm run start` — arranque del servidor

## Integración continua (GitHub Actions)

El workflow `ci.yml` ejecuta:
- Frontend: `npm ci`, `npm run lint`, `npm run build`
- Backend: `npm ci`, verificación de sintaxis con `node --check src/server.js` y `node --check src/db.js`

Se dispara en `push` y `pull_request` a la rama `main` y usa Node.js 20.

## Extensiones futuras

- Gestor de campos dinámicos de producto usando `extra_fields` (JSON).
- Pruebas automatizadas (frontend y backend).
- Distribución/Deploy.

## Licencia

MIT