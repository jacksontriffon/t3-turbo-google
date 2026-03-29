# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
pnpm i

# Development
pnpm dev              # Run all apps (expo, nextjs, tanstack-start) concurrently
pnpm dev:next         # Run only Next.js app and its workspace dependencies

# Build / Check
pnpm build            # Build all packages and apps
pnpm typecheck        # TypeScript type-check across all workspaces
pnpm lint             # ESLint across all workspaces
pnpm lint:fix         # ESLint with auto-fix
pnpm format           # Prettier check
pnpm format:fix       # Prettier with auto-fix

# Database
pnpm db:push          # Push Drizzle schema to Supabase/Vercel Postgres
pnpm db:studio        # Open Drizzle Studio

# Auth
pnpm auth:generate    # Generate Better Auth Drizzle schema → packages/db/src/auth-schema.ts

# UI components
pnpm ui-add           # Interactive shadcn/ui component installer

# Scaffold a new package
pnpm turbo gen init
```

All Next.js scripts wrap commands with `dotenv -e ../../.env --` (via `pnpm with-env`), so the root `.env` is used for local dev. Copy `.env.example` to `.env` before starting.

## Architecture

This is a **Turborepo + pnpm monorepo** using the `@acme/*` package namespace.

### Apps

| App | Path | Description |
|-----|------|-------------|
| `@acme/nextjs` | `apps/nextjs` | Next.js 16, App Router, React 19, Tailwind v4 |
| `@acme/expo` | `apps/expo` | Expo SDK 54, React Native 0.81, NativeWind v5, Expo Router |
| `@acme/tanstack-start` | `apps/tanstack-start` | TanStack Start v1, React 19, Tailwind v4 |

### Packages

| Package | Path | Description |
|---------|------|-------------|
| `@acme/api` | `packages/api` | tRPC v11 router — the only production backend |
| `@acme/auth` | `packages/auth` | Better Auth instance factory (`initAuth`) |
| `@acme/db` | `packages/db` | Drizzle ORM + Vercel Postgres (edge-compatible) |
| `@acme/ui` | `packages/ui` | shadcn/ui component library |
| `@acme/validators` | `packages/validators` | Shared Zod schemas |

### Tooling (`tooling/`)

Shared configs: `@acme/eslint-config`, `@acme/prettier-config`, `@acme/tailwind-config`, `@acme/tsconfig`.

### Data flow

```
Client (React / React Native)
  └─ tRPC + TanStack Query  (@trpc/tanstack-react-query)
       └─ @acme/api  (packages/api/src/root.ts → router/*)
            └─ createTRPCContext  (session from Better Auth + db from Drizzle)
                 ├─ @acme/auth  (better-auth, Discord OAuth, oAuthProxy plugin, Expo plugin)
                 └─ @acme/db   (Drizzle → Vercel Postgres / Supabase)
```

### tRPC procedures

`packages/api/src/trpc.ts` exports two procedure types:
- `publicProcedure` — open to all, has session available but not required
- `protectedProcedure` — throws `UNAUTHORIZED` if no session; `ctx.session.user` is non-nullable

Add new routers in `packages/api/src/router/` and register them in `packages/api/src/root.ts`.

### Auth

`packages/auth/src/index.ts` exports `initAuth(options)` — a factory function called per-app with environment-specific URLs. It uses Better Auth with:
- Discord as the only social provider
- `oAuthProxy` plugin for preview deployments / Expo OAuth relay
- `expo()` plugin for React Native deep-link support

`packages/auth/script/auth-cli.ts` is **only** for schema generation — never import it at runtime.

### Database

`packages/db/src/client.ts` uses `drizzle-orm/vercel-postgres` (edge-compatible). Schema lives in `packages/db/src/schema.ts`; the Better Auth tables are generated into `packages/db/src/auth-schema.ts` (do not hand-edit this file).

### Environment variables

Required variables (validated via `@t3-oss/env-nextjs`):
- `POSTGRES_URL`
- `AUTH_SECRET`
- `AUTH_DISCORD_ID` / `AUTH_DISCORD_SECRET`
- `AUTH_REDIRECT_PROXY_URL` (production URL used by oAuthProxy)

### Zod

Import from `zod/v4` (not `zod`): `import { z } from "zod/v4"`.

### Package versions (catalog)

Shared dependency versions are pinned in `pnpm-workspace.yaml` under `catalog:` / `catalogs:`. When adding dependencies that appear in the catalog, reference the catalog version rather than a fixed version.

### Adding the `@acme/api` package to a new app

The `@acme/api` package should be a **dev dependency only** in client apps (Expo, etc.) to avoid leaking server code to the client bundle. It should be a production dependency only in the Next.js (server) app.
