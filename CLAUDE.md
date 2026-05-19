# mcp-registry

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Components)
- **Language:** TypeScript (strict, no `any`)
- **ORM:** Drizzle ORM
- **Database:** PostgreSQL 17 (Docker)
- **Search:** Meilisearch (Docker)
- **UI:** Tailwind CSS v4, shadcn/ui patterns
- **Auth:** NextAuth.js v5 (GitHub OAuth)
- **MCP:** @modelcontextprotocol/sdk for server validation
- **Linting:** Biome (2-space indent, double quotes, semicolons, line-width 100)
- **Testing:** Vitest
- **Package manager:** pnpm

## Code Conventions

- Named exports only (no default exports except Next.js page/layout requirements)
- kebab-case for files/folders, PascalCase for React components
- No `any` — use proper types or `unknown`
- Comments explain WHY, not WHAT
- API routes in `src/app/api/`
- Components in `src/components/`
- Database schema in `src/db/schema.ts`

## Database

- Always use Drizzle schema — no raw SQL
- Run `pnpm db:push` after schema changes
- Run `pnpm db:studio` for visual database browser

## Docker

- `docker compose up -d` starts PostgreSQL + Meilisearch
- PostgreSQL: localhost:5432
- Meilisearch: localhost:7700

## Testing

- Vitest for unit/integration tests
- Test files in `tests/` or collocated as `*.test.ts`
- Run: `pnpm test`
