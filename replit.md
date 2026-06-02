# MAHADEV SAREE GHOR

A full-stack Bengali clothing store website with a customer-facing shop and an admin panel for product management — no coding needed to manage products.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/mahadev-store run dev` — run the storefront (port 26157)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Optional env: `ADMIN_PASSWORD` — admin panel password (default: `admin123`)
- Required env: `SESSION_SECRET` — JWT signing secret (already set)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + JWT auth
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite + Tailwind CSS + shadcn/ui
- Image storage: Replit Object Storage (GCS-backed)

## Where things live

- **DB Schema**: `lib/db/src/schema/products.ts`
- **API Contract**: `lib/api-spec/openapi.yaml`
- **API Routes**: `artifacts/api-server/src/routes/` (products.ts, admin.ts, storage.ts)
- **Auth utilities**: `artifacts/api-server/src/lib/auth.ts`
- **Frontend**: `artifacts/mahadev-store/src/`
- **Object Storage**: Replit App Storage (bucket auto-provisioned)

## Product Categories

Sarees, Panjabi, Kurti, Churidar, Naity, Men's Shirts, Men's Pants, Kids Dresses, Blouse

## Admin Panel

- URL: `/admin/login`
- Default password: `admin123` (change via `ADMIN_PASSWORD` env var)
- Can: add/edit/delete products, upload images, set prices, toggle availability

## Contact (pre-configured)

- Phone: +91 62903 60893
- WhatsApp: +91 62903 60893  
- Address: Beledanga Mondal Para, Chanditala, Hooghly, West Bengal, India

## Architecture decisions

- JWT-based admin authentication stored in localStorage; all admin mutations pass `Authorization: Bearer <token>` header
- Object Storage (GCS-backed) for product images via presigned URL upload flow — client uploads directly to GCS, not through the server
- Bengali names stored in `name_bn` column; displayed alongside English names throughout the app
- `/api/products/stats` and `/api/products/featured` are "wow" endpoints for the homepage and admin dashboard
- The `products/stats` and `products/featured` routes must be declared BEFORE `products/:id` in Express to avoid param collision

## Gotchas

- Always run codegen after changing `lib/api-spec/openapi.yaml`
- Restart the API server workflow after any backend code changes
- The default admin password is `admin123` — set `ADMIN_PASSWORD` env var to change it

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
