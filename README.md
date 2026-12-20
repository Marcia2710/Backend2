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

## Estrategias de autenticación (Passport.js)

La autenticación está centralizada en `src/config/passport.config.js` mediante estrategias sin sesiones de servidor (`session: false`):

- **`register` (`passport-local`):** Valida campos obligatorios, normaliza el email, verifica unicidad en MongoDB, hashea la contraseña con `bcrypt` y asigna `role: "user"`.
- **`login` (`passport-local`):** Verifica email y contraseña contra la base de datos devolviendo un mensaje genérico (`Credenciales inválidas`) ante cualquier falla; luego el controlador genera el JWT y setea la cookie `currentUser` (`HttpOnly`).
- **`current` (`passport-jwt`):** Extrae el token desde la cookie `currentUser`, valida su firma/expiración e inyecta `{ id, email, role }` en `req.user`.

> **Escalabilidad:** La arquitectura de `passport.config.js` está preparada para incorporar fácilmente proveedores de autenticación externos (como **Google OAuth** o **GitHub**) sin necesidad de modificar `app.js`.


## Estrategias de autenticación (Passport.js)

La autenticación está centralizada en `src/config/passport.config.js` mediante estrategias sin sesiones de servidor (`session: false`):

- **`register` (`passport-local`):** Valida campos obligatorios, normaliza el email, verifica unicidad en MongoDB, hashea la contraseña con `bcrypt` y asigna `role: "user"`.
- **`login` (`passport-local`):** Verifica email y contraseña contra la base de datos devolviendo un mensaje genérico (`Credenciales inválidas`) ante cualquier falla; luego el controlador genera el JWT y setea la cookie `currentUser` (`HttpOnly`).
- **`current` (`passport-jwt`):** Extrae el token desde la cookie `currentUser`, valida su firma y expiración e inyecta `{ id, email, role }` en `req.user`.

> **Preparación para futuros proveedores:** La configuración de `passport.config.js` está estructurada de forma modular para incorporar fácilmente estrategias externas (como **Google** o **GitHub**) sin necesidad de modificar `app.js`.

***Pego aca las pruebas hechas de la entrega 4
C:\Users\Usuario\Desktop\Backend2>del cookies.txt

C:\Users\Usuario\Desktop\Backend2>
C:\Users\Usuario\Desktop\Backend2>curl -i -X POST http://localhost:8080/api/sessions/register -H "Content-Type: application/json" -d "{\"first_name\":\"Ana\",\"last_name\":\"Pérez\",\"email\":\"ana@mail.com\",\"password\":\"Secreta123\"}"
HTTP/1.1 409 Conflict
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 59
ETag: W/"3b-r/HEe3y1n73e5HWCH0b+mcZnJRI"
Date: Sat, 19 Dec 2026 05:33:45 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"error","message":"El email ya está registrado"}
C:\Users\Usuario\Desktop\Backend2>curl -i -X POST http://localhost:8080/api/sessions/register -H "Content-Type: application/json" -d "{\"first_name\":\"Carlos\",\"last_name\":\"Ruiz\",\"email\":\"Carlos@Mail.com \",\"password\":\"Clave1234\"}"
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 145
ETag: W/"91-BNmWl3K3sZi+k3dHswoA9tOASbw"
Date: Sat, 19 Dec 2026 05:34:39 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"success","payload":{"id":"6b26176f52f9ffe5d668bfa6","first_name":"Carlos","last_name":"Ruiz","email":"carlos@mail.com","role":"user"}}
C:\Users\Usuario\Desktop\Backend2>curl -i -X POST http://localhost:8080/api/sessions/login -H "Content-Type: application/json" -d "{\"email\":\"carlos@mail.com\",\"password\":\"Incorrecta999\"}"
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 54
ETag: W/"36-IAEurGKE96Q5Bgp4g8EsDsFpsNs"
Date: Sat, 19 Dec 2026 05:36:46 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"error","message":"Credenciales inválidas"}
C:\Users\Usuario\Desktop\Backend2>curl -i -c cookies.txt -X POST http://localhost:8080/api/sessions/login -H "Content-Type: application/json" -d "{\"email\":\"carlos@mail.com\",\"password\":\"Clave1234\"}"
HTTP/1.1 200 OK
X-Powered-By: Express
Set-Cookie: currentUser=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMjYxNzZmNTJmOWZmZTVkNjY4YmZhNiIsImVtYWlsIjoiY2FybG9zQG1haWwuY29tIiwicm9sZSI6InVzZXIiLCJpYXQiOjE3OTc2NTg2MjMsImV4cCI6MTc5NzY2MjIyM30.cadRPiO36ZKfRNDAPqk8WTBKtC4fo7LSeAl8gKFiPJc; Max-Age=3600; Path=/; Expires=Sat, 19 Dec 2026 06:37:03 GMT; HttpOnly; SameSite=Lax
Content-Type: application/json; charset=utf-8
Content-Length: 47
ETag: W/"2f-bWjPvNLVMadAhlU9yIsjYwq+9/4"
Date: Sat, 19 Dec 2026 05:37:03 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"success","message":"Login correcto"}
C:\Users\Usuario\Desktop\Backend2>curl -i -b cookies.txt http://localhost:8080/api/sessions/current
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 104
ETag: W/"68-qsdnW9YWPO0NLtYVRJmcORtzM5M"
Date: Sat, 19 Dec 2026 05:37:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"success","payload":{"id":"6b26176f52f9ffe5d668bfa6","email":"carlos@mail.com","role":"user"}}
C:\Users\Usuario\Desktop\Backend2>curl -i -H "Cookie: currentUser=token_manipulado_falso" http://localhost:8080/api/sessions/current
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 44
ETag: W/"2c-01lm11+Xb/37WDnk+Zt8MWcANf4"
Date: Sat, 19 Dec 2026 05:38:28 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"error","message":"jwt malformed"}
C:\Users\Usuario\Desktop\Backend2>curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:8080/api/sessions/logout
HTTP/1.1 200 OK
X-Powered-By: Express
Set-Cookie: currentUser=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax
Content-Type: application/json; charset=utf-8
Content-Length: 48
ETag: W/"30-8fYDQCmy8rBti3ACd5jBY0CiyAI"
Date: Sat, 19 Dec 2026 05:38:58 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"success","message":"Sesión cerrada"}
C:\Users\Usuario\Desktop\Backend2>curl -i -b cookies.txt http://localhost:8080/api/sessions/current
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 44
ETag: W/"2c-JSptxqzHH3Km2HJ0rjyXH6E8n54"
Date: Sat, 19 Dec 2026 05:39:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"error","message":"No auth token"}



## Roles y Matriz de Permisos

El sistema maneja tres roles (`user`, `organizer`, `admin`), asignando `user` por defecto en el registro público (no modificable desde el body):

| Acción | `user` | `organizer` | `admin` |
| :--- | :---: | :---: | :---: |
| Consultar eventos publicados (`GET /api/events`) | ✅ | ✅ | ✅ |
| Crear eventos (`POST /api/events`) | ❌ | ✅ | ✅ |
| Modificar/cancelar eventos propios (`PUT /api/events/:id`) | ❌ | ✅ | ✅ |
| Modificar cualquier evento (`PUT /api/events/:id`) | ❌ | ❌ | ✅ |
| Ver todos los usuarios (`GET /api/users`) | ❌ | ❌ | ✅ |

### Diferencia entre `401 Unauthorized` y `403 Forbidden`
- **`401 Unauthorized` (`No autenticado`):** El cliente no envió cookie de sesión o el token JWT es inválido/expirado. Se valida mediante `passportCall('current')`.
- **`403 Forbidden` (`No tenés permisos para realizar esta acción`):** El usuario sí está autenticado, pero su `role` no tiene autorización para esa ruta o intenta modificar un evento creado por otro organizador.


## Gestión de Eventos (`Events`) entgrega 6

### Endpoints de Eventos

| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/events` | Público | Lista eventos con filtros, paginación y ordenamiento |
| `GET` | `/api/events/:id` | Público | Obtiene el detalle de un evento por su ID (`404` si no existe) |
| `POST` | `/api/events` | `organizer`, `admin` | Crea un nuevo evento asignando `organizer` desde `req.user` |
| `PUT` | `/api/events/:id` | Dueño o `admin` | Actualiza datos de un evento activo (no cancelado) |
| `PATCH` | `/api/events/:id/status` | Dueño o `admin` | Cambia el estado (`draft`, `published`, `cancelled`, `finished`) |

### Query Params disponibles en `GET /api/events`
- **Filtros:** `status`, `category`, `location`, `dateFrom` (ISO date), `dateTo` (ISO date)
- **Paginación:** `page` (default `1`), `limit` (default `10`)
- **Ordenamiento:** `sort` (ej. `date`, `-date`, `price`, `-price`)
- **Ejemplo:** `GET /api/events?status=published&category=workshop&page=2&limit=5&sort=date`

### Reglas de negocio principales
- No se permite crear ni reprogramar eventos con fechas pasadas.
- La capacidad (`capacity`) debe ser mayor a `0` y el precio (`price`) mayor o igual a `0`.
- Los eventos no se eliminan físicamente; la cancelación se realiza mediante `PATCH /api/events/:id/status` con `{"status": "cancelled"}`.
- Un evento `cancelled` no puede volver a modificarse ni cambiar de estado, y un evento `finished` no puede volver a `published`.
- Un `organizer` solo puede editar o cambiar el estado de sus propios eventos; un `admin` tiene acceso sobre cualquier evento.

## Tickets, Inscripciones y Control de Cupos

### Endpoints de Tickets

| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/events/:eid/tickets` | Autenticado | Inscribe al usuario autenticado y envía email de confirmación |
| `GET` | `/api/tickets/my-tickets` | Autenticado | Lista los tickets propios con datos del evento (`title`, `date`, `location`) |
| `GET` | `/api/events/:eid/tickets` | Dueño del evento o `admin` | Lista los inscriptos a un evento (`403` para `user` u otro `organizer`) |
| `PATCH` | `/api/tickets/:tid/cancel` | Dueño del ticket o `admin` | Cancela lógicamente el ticket (`status: "cancelled"`) y libera el cupo |

### Estados de Ticket y Reglas de Cupos
- **Estados permitidos:** `confirmed` (por defecto al inscribirse), `pending`, `cancelled`.
- **Cálculo de cupos:** Se suman únicamente los `quantity` de tickets cuyo `status` sea distinto de `cancelled`. Al cancelar un ticket, `cancelledAt` registra la fecha y los lugares vuelven a quedar disponibles automáticamente.
- **Validaciones:** No se permiten inscripciones a eventos que no estén en estado `published`, con fecha pasada, sin cupos suficientes (`availableSeats < quantity`) ni inscripciones activas duplicadas del mismo usuario para el mismo evento.

### Variables de entorno para Email (Nodemailer)
- `MAIL_HOST`: Servidor SMTP (ej. `smtp.ethereal.email` o `https://gmail.com`)
- `MAIL_PORT`: Puerto SMTP (`587` o `465`)
- `MAIL_USER`: Usuario/casilla remitente
- `MAIL_PASS`: Contraseña o App Password SMTP
- `MAIL_FROM`: Nombre y correo visible del remitente
