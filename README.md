# MCP Registry

A self-hosted registry for discovering, searching, and sharing
[Model Context Protocol](https://modelcontextprotocol.io) servers.

This is a personal project, not an official MCP or Anthropic product, and it is not
deployed anywhere. It runs locally. See [Limitations](#limitations) before you do
anything else with it — one endpoint executes shell commands by design.

## What actually works

Every item below was exercised against a running instance, not inferred from the code.

| Capability | Verified behaviour |
|---|---|
| Seed data | 85 servers, 10 categories, 8 tags. Re-running the seed leaves 85, not 170. |
| Full-text search | Meilisearch 1.53.1. Typo-tolerant: `?q=gthub` returns **GitHub**. |
| Browse & filter | `/servers` with category filter, sort, and pagination. |
| Detail pages | SEO title + meta description, install command, capabilities. |
| Per-client configs | Claude Desktop, Cursor, Windsurf, VS Code — all 4 render; 85/85 servers have snippets. |
| MCP validation | Spawns the real server over stdio via the official SDK. Validating `memory` discovered **9 tools in 15.5s** and persisted `status=validated`. |
| Public API | 13 route files. `/api/v1/*` mirrors are rate limited. |
| Rate limiting | Measured: 100 requests returned `200`, the next 5 returned `429`. |
| Install tracking | `POST .../install` increments and persists (0 → 1 → 2). |
| Auth gating | Unauthenticated `POST /api/servers` and `/star` both return `401`; `/dashboard` 307s to sign-in. |
| GitHub OAuth wiring | Sign-in 302s to `github.com/login/oauth/authorize` with correct scopes, callback URI, and PKCE (S256). |
| RSS feed | `/api/feed` returns 50 items as `application/rss+xml`. |
| Build | `pnpm build` succeeds — 22 routes, TypeScript strict, Biome clean across 48 files. |
| Production start | `pnpm start` serves every page and API route, including the auth endpoints. |
| Clean-clone setup | Cloned to an empty directory against an empty database, the README sequence below runs start to finish: 6 tables created, 85 servers seeded, 85 config snippets generated. |

## Limitations

Stated plainly, because they matter more than the feature list.

- **`POST /api/servers/:slug/validate` executes arbitrary commands.** It reads a server's
  stored `installCommand` and spawns it as a subprocess. The endpoint is **unauthenticated
  and unrate-limited**, and submitted install commands are stored without validation. Run
  this only on a machine you trust, against data you trust. **Do not deploy it publicly
  as-is.**
- **There are no meaningful tests.** `pnpm test` exits 0, but `tests/api.test.ts` contains
  three `it.todo` stubs and zero assertions. Treat the suite as a placeholder.
- **GitHub OAuth has never been completed end-to-end.** The flow is wired and redirects
  correctly, but `GITHUB_ID`/`GITHUB_SECRET` ship empty, so sign-in cannot finish until you
  create your own OAuth app. Everything behind sign-in — submissions, starring, the
  dashboard — is therefore unverified at runtime.
- **Rate limiting is in-memory.** A per-process `Map`, so it resets on restart and gives no
  protection across multiple instances. It keys on `x-forwarded-for`, falling back to a
  single shared `unknown` bucket when that header is absent — as it is in local dev.
- **`githubStars` values are seed constants,** not live GitHub data. Nothing refreshes them.
- **No deployment, CI, or migrations.** Schema changes go out via `drizzle-kit push`; the
  `drizzle/` migration folder is unused.

## Prerequisites

- Node.js 22+ (developed against v25.8.2)
- pnpm (developed against 11.1.2)
- Docker, for PostgreSQL and Meilisearch

## Quick start

```bash
git clone https://github.com/salahuddinuqaili/mcp-registry.git
cd mcp-registry

cp .env.example .env          # defaults work as-is for local development
docker compose up -d          # PostgreSQL on :5433, Meilisearch on :7700
pnpm install

pnpm db:push                  # create tables
pnpm db:seed                  # 85 servers (idempotent)
pnpm search:setup             # configure the Meilisearch index
pnpm search:sync              # PostgreSQL -> Meilisearch
pnpm db:backfill-configs      # generate per-client config snippets

pnpm dev
```

Then open http://localhost:3000.

Two things worth knowing:

- Postgres is published on host port **5433**, not 5432, to avoid colliding with an existing
  local Postgres. `.env.example` already matches.
- Sign-in stays unavailable until you add `GITHUB_ID` and `GITHUB_SECRET`. Create an OAuth
  app at <https://github.com/settings/developers> with callback URL
  `http://localhost:3000/api/auth/callback/github`. Everything else works signed out.

## Development

```bash
pnpm dev               # dev server (pnpm dev -p 3007 to change port)
pnpm build             # production build
pnpm lint              # Biome check
pnpm lint:fix          # Biome auto-fix
pnpm test              # Vitest (see Limitations)
pnpm db:studio         # Drizzle Studio
pnpm search:sync       # re-sync search index
pnpm validate:all      # re-validate servers via the MCP SDK
```

## API

`/api/v1/*` endpoints are rate limited to 100 requests/minute per IP.

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/api/v1/servers` | GET | – | List servers (filter, sort, paginate) |
| `/api/v1/search?q=` | GET | – | Typo-tolerant full-text search |
| `/api/v1/servers/:slug` | GET | – | Server detail with tags |
| `/api/v1/categories` | GET | – | Categories with server counts |
| `/api/feed` | GET | – | RSS feed of recent servers |
| `/api/servers/:slug/install` | POST | – | Increment download count |
| `/api/servers/:slug/validate` | POST | – | Trigger MCP validation — **see Limitations** |
| `/api/servers` | POST | required | Submit a server |
| `/api/servers/:slug/star` | POST/DELETE | required | Toggle star |

`/api/servers`, `/api/search`, and `/api/categories` exist as unversioned, unlimited
equivalents of their `/api/v1` counterparts.

## Tech stack

Next.js 15 · React 19 · TypeScript (strict) · Drizzle ORM · PostgreSQL 17 · Meilisearch ·
Tailwind CSS v4 · NextAuth.js v5 (beta) · Biome · Vitest · pnpm

## License

[MIT](LICENSE)
