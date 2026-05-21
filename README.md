# MCP Registry

Discover, search, and share [Model Context Protocol](https://modelcontextprotocol.io) servers. Like npm, but for MCP.

## Features

- **85+ real MCP servers** seeded from official and community sources
- **Instant search** with typo-tolerant full-text search (Meilisearch)
- **Category browsing** across 10 categories with filtering and pagination
- **Server detail pages** with SEO metadata, install commands, and one-click config generation
- **Per-client configs** for Claude Desktop, Cursor, Windsurf, and VS Code Copilot (OS-aware)
- **MCP validation** — connects to servers via the official SDK, discovers tools/resources/prompts
- **GitHub OAuth** — sign in to submit servers and star your favourites
- **Community starring** with trending sections and star counts
- **Versioned public API** (`/api/v1/`) with rate limiting (100 req/min)
- **RSS feed** for recently added servers
- **Install tracking** with download counts

## Quick Start

```bash
# Start PostgreSQL and Meilisearch
docker compose up -d

# Install dependencies
pnpm install

# Set up environment
cp .env.example .env
# Edit .env to add GITHUB_ID and GITHUB_SECRET for OAuth

# Push database schema and seed data
pnpm db:push
pnpm db:seed

# Configure search and sync
pnpm search:setup
pnpm search:sync

# Generate config snippets for all servers
pnpm db:backfill-configs

# Start dev server
pnpm dev
```

## Development

```bash
pnpm dev               # Next.js dev server (auto-selects port if 3000 is taken)
pnpm build             # Production build
pnpm lint              # Biome linter
pnpm lint:fix          # Biome auto-fix
pnpm test              # Vitest
pnpm db:studio         # Drizzle Studio (DB GUI)
pnpm db:seed           # Seed 85 real MCP servers (idempotent)
pnpm search:sync       # Sync PostgreSQL → Meilisearch
pnpm validate:all      # Re-validate all servers via MCP SDK
```

## API

All endpoints are available at `/api/v1/` with rate limiting.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/servers` | GET | List servers (filter, sort, paginate) |
| `/api/v1/search?q=` | GET | Full-text search |
| `/api/v1/servers/:slug` | GET | Server detail with tags |
| `/api/v1/categories` | GET | Categories with server counts |
| `/api/servers` | POST | Submit server (auth required) |
| `/api/servers/:slug/star` | POST/DELETE | Toggle star (auth required) |
| `/api/servers/:slug/install` | POST | Track install |
| `/api/servers/:slug/validate` | POST | Trigger MCP validation |
| `/api/feed` | GET | RSS feed (XML) |

## Tech Stack

Next.js 15 · React 19 · TypeScript · Drizzle ORM · PostgreSQL 17 · Meilisearch · Tailwind CSS v4 · NextAuth.js v5 · Biome · Vitest · pnpm

## Prerequisites

- Node.js 22+
- pnpm
- Docker (for PostgreSQL and Meilisearch)

## License

MIT
