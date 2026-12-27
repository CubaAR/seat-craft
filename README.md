# SeatCraft

Flash-sale ticketing engine — **Milestone 0** (pure JavaScript ES Modules pnpm workspace monorepo, shared contract package, and base app shells).

## Structure

- `apps/web` — React 19 + Vite + JavaScript (`.jsx`/`.js`) + Tailwind CSS v4 + shadcn/ui + Zustand + TanStack Query + Sonner
- `apps/api` — Node.js + Express + JavaScript ESM (`"type": "module"`) + Zod env validation + Mongoose + ioredis + Pino (`server.js` & `worker.js`)
- `packages/shared` — Shared status enums, Socket.IO event constants, unified error codes, and Zod validation schemas
- `packages/config` — Shared ESLint 9 flat configurations
- `e2e` — Placeholder for future end-to-end tests

## Local Setup (Windows)

Copy environment templates (never commit `.env`):

```powershell
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env
```

Install dependencies and run verification:

```powershell
pnpm install
pnpm lint
pnpm build
pnpm dev
```

## Endpoints (Milestone 0)

- `GET http://127.0.0.1:4000/api/v1/health` — Process liveness
- `GET http://127.0.0.1:4000/api/v1/ready` — Local MongoDB (`rs0`) and Redis connectivity
