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
   git clone <https://github.com/Marcia2710/Backend2.git>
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



### Registro de usuarios (`POST /api/sessions/register`)
Permite registrar un nuevo usuario validando los datos y encriptando la contraseña.

- **Body esperado (JSON):**
  ```json
  {
    "first_name": "Ana",
    "last_name": "Pérez",
    "email": "Ana@Mail.com ",
    "password": "Secreta123"
  }
  ```
- **Reglas de validación:**
  - Todos los campos son obligatorios (`first_name`, `last_name`, `email`, `password`).
  - El email se normaliza (`trim` + minúsculas) y debe tener formato válido.
  - La contraseña debe tener al menos 6 caracteres y se almacena hasheada con `bcrypt`.
  - El `role` se asigna automáticamente como `"user"` (no puede modificarse desde el body).
- **Respuestas:**
  - `201 Created`: Usuario registrado (devuelve `id`, `first_name`, `last_name`, `email`, `role` sin contraseña).
  - `400 Bad Request`: Campos faltantes, formato de email inválido o contraseña corta.
  - `409 Conflict`: El email ya se encuentra registrado.

## Rutas disponibles

| Método | Endpoint | Descripción | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica que el servidor esté activo | No |
| `GET` | `/api/events` | Lista inicial de eventos | No |
| `POST` | `/api/sessions/register` | Registra un nuevo usuario | No |
| `POST` | `/api/sessions/login` | Inicia sesión y guarda JWT en cookie `currentUser` | No |
| `GET` | `/api/sessions/current` | Devuelve los datos del usuario autenticado | Cookie JWT |
| `POST` | `/api/sessions/logout` | Elimina la cookie `currentUser` y cierra sesión | No |

### Ejemplos de Request / Response

#### `POST /api/sessions/login`
- **Request:**
  ```json
  { "email": "ana@mail.com", "password": "Secreta123" }
  ```
- **Response `200 OK`** (setea cookie `currentUser` `HttpOnly`):
  ```json
  { "status": "success", "message": "Login correcto" }
  ```
- **Response `401 Unauthorized`**:
  ```json
  { "status": "error", "message": "Credenciales inválidas" }
  ```

#### `GET /api/sessions/current`
- **Response `200 OK`** (con cookie válida):
  ```json
  { "status": "success", "payload": { "id": "665f2a...", "email": "ana@mail.com", "role": "user" } }
  ```
- **Response `401 Unauthorized`** (sin cookie o token inválido):
  ```json
  { "status": "error", "message": "No autenticado" }
  ```

#### `POST /api/sessions/logout`
- **Response `200 OK`** (elimina la cookie `currentUser`):
  ```json
  { "status": "success", "message": "Sesión cerrada" }
  ```

