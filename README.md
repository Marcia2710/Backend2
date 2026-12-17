# Plataforma de Eventos e Inscripciones — API Backend

## Temática elegida
API RESTful para la gestión de eventos culturales, talleres y venta/reserva de entradas, diseñada con una arquitectura escalable por capas.

## Tecnologías
- Node.js (Módulos ESM)
- Express
- Mongoose (Modelado de datos)
- Dotenv

## Instalación
1. Clonar el repositorio:
   ```bash
   git clone <URL_DE_TU_REPOSITORIO>
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```

## Configuración de variables de entorno
Crear un archivo `.env` en la raíz del proyecto basado en `.env.example`:
```env
PORT=8080
NODE_ENV=development
MONGO_URL=mongodb://localhost:27017/eventos_db
JWT_SECRET=tu_clave_secreta
```

## Cómo ejecutar
- **Modo desarrollo:** `npm run dev`
- **Modo producción:** `npm start`

## Estructura de carpetas
```text
proyecto-eventos/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   ├── routes/
│   │   ├── events.router.js
│   │   └── sessions.router.js
│   ├── controllers/
│   │   ├── events.controller.js
│   │   └── sessions.controller.js
│   ├── services/
│   ├── repositories/
│   ├── dao/
│   ├── models/
│   │   ├── User.js
│   │   └── Event.js
│   ├── middlewares/
│   └── utils/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Rutas disponibles
- `GET /api/health` — Verifica el estado activo del servidor.
- `GET /api/events` — Obtiene el listado inicial de eventos (`payload: []`).
- `GET /api/sessions` — Endpoint base de verificación para futuras rutas de autenticación.
