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
| DB seed | `pnpm db:seed` (85 real MCP servers, idempotent) |
| DB browser | `pnpm db:studio` |
| Search setup | `pnpm search:setup` (configure Meilisearch index) |
| Search sync | `pnpm search:sync` (sync PostgreSQL → Meilisearch) |
| Backfill configs | `pnpm db:backfill-configs` (generate configSnippets for all servers) |
| Validate all | `pnpm validate:all` (re-validate servers with MCP SDK) |
| Start services | `docker compose up -d` (PostgreSQL :5432, Meilisearch :7700) |

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/  # NextAuth route handler
│   │   ├── categories/          # GET categories with counts
│   │   ├── feed/                # GET RSS feed (XML)
│   │   ├── search/              # GET Meilisearch proxy
│   │   ├── servers/             # GET (list) / POST (submit)
│   │   │   └── [slug]/
│   │   │       ├── route.ts     # GET single server
│   │   │       ├── install/     # POST increment download count
│   │   │       ├── star/        # POST/DELETE toggle star
│   │   │       └── validate/    # POST trigger MCP validation
│   │   └── v1/                  # Versioned API (rate-limited mirrors)
│   ├── dashboard/               # User's submitted servers
│   ├── docs/                    # API documentation page
│   ├── servers/
│   │   ├── page.tsx             # Browse with search/filter/pagination
│   │   ├── [slug]/page.tsx      # Detail with SEO, configs, capabilities
│   │   ├── new/                 # Recently added servers
│   │   └── trending/            # Most-starred this week
│   └── submit/                  # Authenticated submission form
├── components/                  # React components
│   ├── auth-button.tsx          # Sign-in/out with avatar
│   ├── config-snippets.tsx      # Tabbed client config UI
│   ├── copy-button.tsx          # Clipboard copy
│   ├── health-dot.tsx           # Validation freshness indicator
│   ├── install-button.tsx       # Copy + track install
│   ├── pagination.tsx           # URL-param pagination
│   ├── server-capabilities.tsx  # Tools/resources/prompts display
│   ├── server-card.tsx          # Server listing card
│   ├── star-button.tsx          # Toggle star with count
│   ├── category-filter.tsx      # Sidebar category links
│   ├── search-bar.tsx           # Search with navigation
│   └── submit-form.tsx          # Server submission form
├── db/
│   ├── schema.ts                # Drizzle schema (users, servers, categories, tags, serverTags, stars)
│   ├── index.ts                 # DB client (postgres.js driver)
│   ├── seed.ts                  # 85 real MCP servers
│   ├── sync-search.ts           # PostgreSQL → Meilisearch sync
│   └── backfill-configs.ts      # Generate configSnippets for all servers
└── lib/
    ├── auth.ts                  # NextAuth v5 config (GitHub OAuth, user upsert)
    ├── config-generator.ts      # Client config snippets (Claude, Cursor, Windsurf, VS Code)
    ├── mcp-validator.ts         # MCP SDK client — listTools/Resources/Prompts
    ├── meilisearch.ts           # Search client
    ├── meilisearch-setup.ts     # Index configuration
    ├── rate-limit.ts            # In-memory rate limiter (100 req/min)
    ├── server-visibility.ts     # Which statuses count as publicly listed
    └── validation-scheduler.ts  # Batch re-validation script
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
- Listing queries must use `isVisible()` / `VISIBLE_STATUS_FILTER` from
  `src/lib/server-visibility.ts`, never a bare `status = "active"` — validation
  promotes a server to `validated`, and a bare filter would hide it site-wide
- After schema edits: `pnpm db:push` to sync
- DB client in `src/db/index.ts` uses `postgres` (postgres.js), not `pg`
- Tables: `users`, `servers` (UUID PK, submittedBy FK), `categories`, `tags`, `serverTags` (join), `stars` (join)
- jsonb columns: `capabilities`, `configSnippets` — cast with `as` when reading

## Search

- Meilisearch client in `src/lib/meilisearch.ts`
- Search API proxied through `/api/search` and `/api/v1/search`
- Index config: searchable (name, description, author, npmPackage, tags), filterable (category, tags, status, featured), sortable (githubStars, name, createdAt, downloadCount)
- Dev master key: set in `docker-compose.yml` and `.env`

## Auth

- NextAuth v5 (beta) with GitHub OAuth provider
- Config in `src/lib/auth.ts` — upserts user on sign-in
- Session callback attaches DB user ID to `session.user.id`
- Env vars: `NEXTAUTH_SECRET`, `GITHUB_ID`, `GITHUB_SECRET`
- GitHub profile types need explicit cast (`as GitHubProfile`)

## API

- Legacy routes: `/api/servers`, `/api/search`, `/api/categories`
- Versioned routes: `/api/v1/*` — identical but rate-limited (100 req/min per IP)
- Auth-required: `POST /api/servers`, `POST/DELETE /api/servers/[slug]/star`
- Fire-and-forget: `POST /api/servers/[slug]/install`

## Testing

- Vitest — tests in `tests/` or collocated as `*.test.ts`
- Run: `pnpm test`

## Key Files

- `DECISIONS.md` — architecture decision log (append-only)
- `SPEC.md` — 4-phase implementation roadmap (all phases complete)
- `drizzle.config.ts` — Drizzle Kit config (schema path, dialect)
- `.env.example` — all required env vars with defaults
