# Tracking API Backend

Backend enterprise desarrollado con Node.js, TypeScript, Express 5, Prisma ORM y PostgreSQL.

Incluye:

* JWT Authentication
* Refresh Tokens
* RBAC (Roles & Permissions)
* Módulos dinámicos
* Validaciones con Zod
* Prisma ORM
* PostgreSQL
* Arquitectura modular enterprise
* Manejo global de errores

---

# Despliegue

Para instalar el backend en un VPS Ubuntu con Docker, PostgreSQL, Nginx y HTTPS, consulta la [guía de despliegue](DEPLOYMENT.md).

---

# Tecnologías

* Node.js
* TypeScript
* Express 5
* Prisma ORM
* PostgreSQL
* Zod
* JWT
* bcrypt

---

# Requisitos

Antes de iniciar debes tener instalado:

* Node.js 22+
* PostgreSQL 15+
* npm
* Git

---

# Clonar proyecto

```bash
git clone <URL_DEL_REPOSITORIO>
```

Entrar al proyecto:

```bash
cd tracking-api
```

---

# Instalar dependencias

```bash
npm install
```

---

# Variables de entorno

Crear archivo:

```bash
.env
```

Ejemplo:

```env
PORT=3000

DATABASE_URL="postgresql://postgres:postgres@localhost:5432/tracking_api"

JWT_SECRET="super_secret_access"
JWT_REFRESH_SECRET="super_secret_refresh"

ACCESS_TOKEN_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"
```

---

# Crear base de datos PostgreSQL

Ejemplo:

```sql
CREATE DATABASE tracking_api;
```

---

# Prisma

## Generar cliente Prisma

```bash
npx prisma generate
```

---

# Ejecutar migraciones

```bash
npx prisma migrate dev
```

Esto:

* crea tablas
* aplica migraciones
* sincroniza Prisma

---

# Ejecutar seeds

```bash
npx prisma db seed
```

Esto crea:

* roles iniciales
* permisos iniciales
* módulos iniciales
* usuario administrador

---

# Usuario administrador inicial

```text
Email:
admin@tracking.com

Password:
Admin123*
```

---

# Levantar proyecto

Modo desarrollo:

```bash
npm run dev
```

Servidor:

```text
http://localhost:3000
```

---

# Estructura del proyecto

```text
src/
│
├── config/
│   ├── env.ts
│   └── prisma.ts
│
├── modules/
│   ├── auth/
│   └── users/
│
├── routes/
│
├── shared/
│   ├── errors/
│   ├── middlewares/
│   ├── types/
│   └── utils/
│
├── app.ts
└── server.ts
```

---

# Arquitectura

```text
ROUTES
↓
CONTROLLERS
↓
SERVICES
↓
REPOSITORIES
↓
DATABASE
```

---

# Autenticación

El backend utiliza:

* Access Token JWT
* Refresh Token JWT
* Bearer Authentication

---

# Login

## Endpoint

```http
POST /api/auth/login
```

## Body

```json
{
  "email": "admin@tracking.com",
  "password": "Admin123*"
}
```

## Respuesta

```json
{
  "accessToken": "TOKEN",
  "refreshToken": "TOKEN"
}
```

---

# Refresh Token

## Endpoint

```http
POST /api/auth/refresh
```

## Body

```json
{
  "refreshToken": "TOKEN"
}
```

## Respuesta

```json
{
  "accessToken": "NEW_TOKEN"
}
```

---

# Authorization Header

Las APIs protegidas requieren:

```http
Authorization: Bearer TOKEN
```

---

# Users API

## Obtener perfil

```http
GET /api/users/profile
```

---

## Listar usuarios

```http
GET /api/users?page=1&limit=10&search=admin
```

---

## Obtener usuario por ID

```http
GET /api/users/:id
```

---

## Crear usuario

```http
POST /api/users
```

## Body

```json
{
  "name": "Juan Perez",
  "email": "juan@test.com",
  "password": "12345678",
  "roleIds": [1]
}
```

---

# Roles y permisos

El backend utiliza RBAC dinámico.

## Flujo

```text
Usuario
↓
Roles
↓
Permisos
↓
Módulos
```

El frontend puede utilizar esta información para:

* mostrar módulos
* ocultar pantallas
* validar acciones
* construir menú dinámico

---

# Validaciones

Todas las APIs utilizan:

* Zod
* validaciones estrictas
* manejo global de errores

---

# Errores

La API responde errores consistentes:

```json
{
  "success": false,
  "message": "Validation error"
}
```

---

# Scripts disponibles

## Desarrollo

```bash
npm run dev
```

---

## Build producción

```bash
npm run build
```

---

## Ejecutar producción

```bash
npm run start
```

---

## Prisma Studio

```bash
npx prisma studio
```

Abre interfaz visual de la base de datos.

---

# Flujo recomendado frontend

```text
1. Login
2. Guardar accessToken
3. Guardar refreshToken
4. Consumir APIs protegidas
5. Si access expira:
   llamar /auth/refresh
6. Reintentar request
```

---

# Notas importantes

* Nunca guardar passwords en texto plano
* Nunca compartir .env
* Nunca subir credenciales al repositorio
* El backend utiliza soft delete
* Los tokens JWT tienen expiración

---

# Estado actual del proyecto

Actualmente incluye:

* Auth
* Refresh Token
* Roles
* Permisos
* Módulos
* Users CRUD base
* Middleware auth
* Middleware permisos
* Error handler global
* Prisma ORM
* PostgreSQL

---

# Próximas mejoras

* Swagger/OpenAPI
* Docker
* Redis
* Auditoría
* WebSockets
* Queue system
* Cache
* Multi tenant

---

# Contacto

En caso de problemas:

* revisar variables .env
* verificar PostgreSQL activo
* ejecutar prisma generate
* ejecutar migraciones
* ejecutar seeds
