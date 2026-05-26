# AGENTS.md

## Project Overview

This is a Node.js + Express + TypeScript API for a package tracking system. It uses Prisma with PostgreSQL, Redis for token blacklist support, JWT authentication, and RBAC permissions.

Main domain split:
- `User`: system login, roles, permissions, and admin/operator access.
- `Client`: business customer that owns packages and should only see their own package data.
- `Role` / `Permission` / `Module`: RBAC structure used by middleware and the frontend menu.

## Common Commands

```bash
npm run build
npm run dev
npm run start
npm run db:generate
npm run db:migrate:deploy
npm run db:seed
```

Local Docker development:

```bash
docker compose up -d --build
docker compose logs -f api
docker compose exec api npx prisma migrate deploy
docker compose exec api npx prisma generate
```

Production Docker/Railway uses `Dockerfile` and starts with:

```bash
npm run railway:start
```

This runs Prisma generate, migrations, seed, and then `node dist/server.js`.

## Environment Variables

Required:

```txt
DATABASE_URL
JWT_SECRET
JWT_REFRESH_SECRET
```

Optional:

```txt
PORT
REDIS_HOST
REDIS_PORT
```

Do not commit `.env` or generated build artifacts.

## Code Organization

Modules follow this pattern:

```txt
src/modules/<module>/<module>.routes.ts
src/modules/<module>/<module>.controller.ts
src/modules/<module>/<module>.service.ts
src/modules/<module>/<module>.repository.ts
src/modules/<module>/<module>.schema.ts
```

Routes should be registered in `src/routes/index.ts`.

Use:
- Zod schemas for request validation.
- Services for business logic.
- Repositories for Prisma access.
- `AppError`, `NotFoundError`, `UnauthorizedError`, and `ForbiddenError` for expected errors.

## RBAC Notes

Protected routes should use:

```ts
authMiddleware
permissionMiddleware("module.action")
```

Existing permission examples:

```txt
users.read
users.create
users.update
users.delete
clients.read
clients.create
clients.update
clients.delete
roles.read
roles.create
roles.update
roles.delete
```

Users receive roles. Roles receive permissions. Permissions are linked to modules for frontend menu visibility.

## Prisma Notes

When changing `prisma/schema.prisma`:

1. Add a migration under `prisma/migrations`.
2. Run `npx prisma validate`.
3. Run `npx prisma generate`.
4. Run `npm run build`.

For Railway, migrations and seed run at container startup through `npm run railway:start`.

## Verification Before Commit

Run at least:

```bash
npm run build
npx prisma validate
```

For API changes, also test with curl or Postman against local Docker when possible.
