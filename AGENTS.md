# AGENTS.md

## Proyecto: App tipo Trello (full-stack)

Monorepo `D:\trello`: `server/` (backend funcional) + `client/` (vacío, pendiente React/Vite).

### Estado actual
- Backend **completo y probado**: auth (register, login + JWT, verify-email, `GET /users/me`), **Boards CRUD** (create/list/detail/update/delete), **Lists CRUD** (create/get/update incl. `position`/delete), **Cards CRUD** (create/get/update/delete/**move** siempre al final), CORS habilitado, cascade delete.
- **Siguiente tarea acordada (Fase 2):** frontend `client/` con React + Vite: login/registro/verificación de email, lista de boards, tablero con lists/cards y drag&drop para mover card (proxy `/api` → `localhost:3000`).
- Después: Google OAuth (requiere credenciales en Google Cloud Console), refactor de seguridad del `DELETE /users/delete/:email`, boards públicos (el modelo ya tiene `isPublic`).

### Cómo ejecutar
- `server/`: `npm run dev` (usa `tsx watch src/index.ts`). API en `http://localhost:3000` con **CORS abierto** (`cors()` por defecto).
- BD: contenedor Docker `server-postgresdb-1` (postgres:16, localhost:5432, datos en `server/postgres-data/`).
- Cliente Prisma se genera en `src/generated/prisma` (está en `.gitignore`) → **siempre `npx prisma generate` tras cambiar el schema**, además de `npx prisma migrate dev --name <nombre>`.
- Pruebas: archivos **REST Client** `.http` en `server/http/` (`user`, `board`, `list`, `card`) con variables `@baseUrl`/`@token` y placeholders de IDs. Token JWT caduca en 2h.

### Stack y estructura
- **Stack:** Node 22, npm, Express 5, TypeScript (strict, module `nodenext`, ESM con imports relativos terminados en `.js`), Prisma 7 + adapter pg, PostgreSQL, zod, bcryptjs, jsonwebtoken, nodemailer, envalid, dotenv, cors.
- **Arquitectura:** MVC + capas limpias:
  - `src/config/` → adaptadores: `bcrypt.ts`, `token.ts` (jwt), `mailer.ts` (nodemailer), `envs.ts` (envalid).
  - `src/data/init.ts` → `PrismaClient` con adapter `PrismaPg` (lee `process.env.DATABASE_URL`).
  - `src/domain/` → `dtos/` (zod: `register`, `login`, `verify-email`, `board/{create,update}-board`, `list/{create,update}-list`, `card/{create,update,move}-card`), `entities/` (`user.entity.ts` con enum `Role`, `board.entity.ts`), `errors/custom.error.ts`.
  - `src/presentation/` → `app.server.ts` (clase AppServer + CORS), `app.routes.ts` (monta `/users`, `/boards`, `/lists`, `/cards`), `middleware/auth.middleware.ts`, y por recurso `auth/`, `board/`, `list/`, `card/` (cada uno: `*.controller.ts`, `*.routes.ts`, `service/*.service.ts`).
- **Patrón por recurso:** DTO zod → service (usa Prisma + CustomError) → controller (valida DTO, `req.user.id`, `.then/.catch`, `handleError`) → routes (con `authMiddleware`).

### Modelo de datos (schema.prisma)
- `User` (id uuid, name, email unique, password, role enum user/admin, createdAt, **emailVerified Boolean, verificationToken String? unique, verificationExpiresAt DateTime?**) → `boards Board[]`
- `Board` (title, isPublic, ownerId FK) → `lists`, `cards`
- `List` (title, position Int, boardId FK) → `cards`
- `Card` (title, description?, position Int, listId FK, boardId FK)
- **`onDelete: Cascade` en las 4 relaciones** (User→Board→List→Card).

### Endpoints implementados
| Ruta | Auth | Estado |
|------|------|--------|
| `POST /users/register` | no | ✅ devuelve mensaje "revisa tu email" (NO auto-verifica) |
| `POST /users/verify-email` `{token}` | no | ✅ marca emailVerified |
| `POST /users/login` | no | ✅ devuelve `{token, user}` |
| `GET /users/me` | sí | ✅ |
| `DELETE /users/delete/:email` | no | ✅ herramienta de prueba (refactor pendiente) |
| `POST /boards`, `GET /boards` | sí | ✅ |
| `GET /boards/:id` (incluye lists → cards) | sí | ✅ |
| `PATCH /boards/:id` (title/isPublic), `DELETE /boards/:id` | sí | ✅ |
| `POST /boards/:boardId/lists`, `GET /boards/:boardId/lists` | sí | ✅ |
| `PATCH /lists/:id` (title/**position**), `DELETE /lists/:id` | sí | ✅ |
| `POST /lists/:listId/cards`, `GET /lists/:listId/cards` | sí | ✅ |
| `PATCH /cards/:id` (title/description), `DELETE /cards/:id` | sí | ✅ |
| `POST /cards/:id/move` `{targetListId}` (siempre al final) | sí | ✅ |

Todos los services verifican **ownership** (board→ownerId, list/card→board del user; move exige target list del mismo board).

### Env `.env` (variables requeridas)
`PORT`, `DATABASE_URL`, `POSTGRES_USER/PASSWORD/DB`, `JWT_SECRET`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER`, `SMTP_PASS` (app password de Gmail), `FRONTEND_URL=http://localhost:5173`. Ya existe `server/.env.example`.

### Gotchas / trampas conocidas
1. `tokenAdapter.generate/verify` **necesitan `return`** (era un bug: devolvía `undefined`).
2. `auth.service.ts`: `registerUser` **no debe** contener la lógica de verify — debe haber un método `verifyEmail(token)` separado.
3. Typo en getters: `AppRoutes.rotues` y `AuthRoutes.rotues` (con "o"); `BoardRoutes.routes` (correcto). Los de list/card: `ListRoutes.boardRoutes`/`itemRoutes` y `CardRoutes.listRoutes`/`itemRoutes`.
4. Validación de DTO **inconsistente**: `auth` usa `JSON.parse(result.error.message)`; `board/list/card` usan `result.error.issues.map(i => i.message).join(", ")`. Pendiente unificar (decisión del usuario: queda así).
5. Link de verificación apunta a `http://localhost:5173/verify-email?token=...` → el frontend (Fase 2) debe leer el query param y llamar `POST /users/verify-email`.
6. `board.entity.ts` tiene bug: `if (!isPublic)` lanza error con `false` (no rompe porque el service retorna Prisma directo; sin conectar la entidad).
7. `.gitignore` ya está bien (`node_modules`, `postgres-data`, `dist` sin anclar). OJO: `node_modules/` y `server/postgres-data/` quedaron **trackeados** en commits antiguos (se hizo `git rm -r --cached`) → **no hacer `git add .` a ciegas** y no re-commitearlos.
8. `client/` está vacío; al crearlo con Vite, verificar `vite.config.ts` proxy `/api` → `localhost:3000` (las rutas del backend NO tienen prefijo `/api`).
9. **Express 5 NO propaga params de `router.use("/boards/:boardId/lists", sub)`** → dentro del sub-router `req.params` queda `{}`. Solución aplicada: definir el param en la ruta del propio sub-router (`/:boardId/lists`) y montarlo en prefijo fijo (`router.use("/boards", ListRoutes.boardRoutes)`). Además `req.params.xx` se tipa `string | string[]` → usar `req.params.xx as string`.
10. `exactOptionalPropertyTypes` está activo → en los `update`, construir el `data` con spread condicional: `...(campo !== undefined && { campo })`.