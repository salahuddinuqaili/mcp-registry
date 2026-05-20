# mcp-registry

A public registry for discovering and sharing MCP (Model Context Protocol) servers.

## Tech Stack

Next.js 15 (App Router) · TypeScript (strict) · Drizzle ORM · PostgreSQL 17 · Meilisearch · Tailwind CSS v4 · NextAuth.js v5 (GitHub OAuth) · Biome · Vitest · pnpm

## Commands

| Task | Command |
|------|---------|
| Dev server | `pnpm dev` |
| Lint | `pnpm lint` (check) / `pnpm lint:fix` (auto-fix) |
| Test | `pnpm test` |
| DB push schema | `pnpm db:push` |
| DB generate migration | `pnpm db:generate` |
| DB browser | `pnpm db:studio` |
| Start services | `docker compose up -d` (PostgreSQL :5432, Meilisearch :7700) |

## Project Structure

```
src/
├── app/              # Next.js App Router pages & API routes
│   ├── api/servers/  # GET/POST server listings
│   ├── api/search/   # Meilisearch proxy
│   ├── servers/      # Browse + [id] detail pages
│   └── submit/       # Server submission form
├── components/       # React components (server-card, search-bar, category-filter)
├── db/
│   ├── schema.ts     # Drizzle schema (servers, categories, tags, serverTags)
│   └── index.ts      # DB client (postgres.js driver)
└── lib/
    ├── meilisearch.ts    # Search client
    └── mcp-validator.ts  # MCP manifest validation
```

## Code Conventions

- **Exports:** Named only — no `default` except Next.js page/layout
- **Files:** kebab-case. **Components:** PascalCase
- **Types:** No `any` — use proper types or `unknown`
- **Imports:** Path alias `@/*` maps to `src/*`
- **Formatting:** Biome — 2-space indent, double quotes, semicolons, 100 char line width
- Run `pnpm lint:fix` before committing

## Database

- All schema changes go through `src/db/schema.ts` — no raw SQL
- After schema edits: `pnpm db:push` to sync
- DB client in `src/db/index.ts` uses `postgres` (postgres.js), not `pg`
- Tables: `servers` (UUID PK), `categories`, `tags`, `serverTags` (join)

## Search

- Meilisearch client in `src/lib/meilisearch.ts`
- Search API proxied through `/api/search`
- Dev master key: set in `docker-compose.yml` and `.env`

## Auth

- NextAuth v5 with GitHub OAuth provider
- Env vars: `NEXTAUTH_SECRET`, `GITHUB_ID`, `GITHUB_SECRET`

## Testing

- Vitest — tests in `tests/` or collocated as `*.test.ts`
- Run: `pnpm test`

## Key Files

- `DECISIONS.md` — architecture decision log (append-only)
- `drizzle.config.ts` — Drizzle Kit config (schema path, dialect)
- `.env.example` — all required env vars with defaults
