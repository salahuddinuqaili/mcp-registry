# MCP Registry: Implementation Roadmap

## Context

The MCP ecosystem is growing fast but server discovery is fragmented — GitHub searches, awesome-lists, word of mouth. Competitors exist (smithery.ai, mcp.so, Glama) but none validate servers, generate per-client install configs, or offer a public API. This plan turns the scaffolded repo into a leading registry by shipping a functional product fast (Phase 1), then layering differentiators (Phases 2-4).

---

## Phase 1: Functional Browse & Seed Data (One Session)

**Goal:** A working, browseable registry with 50-100 real MCP servers, instant search, and SEO-ready detail pages. Read-only (no auth, no submissions).

### 1.1 Setup & Schema Extension

- `pnpm install`, copy `.env.example` to `.env`, `docker compose up -d`
- **Extend `src/db/schema.ts`:**
  - Add to `servers`: `slug` (varchar unique), `iconUrl` (text), `githubStars` (integer), `status` (varchar default `'pending'`), `transportType` (varchar), `capabilities` (jsonb), `validatedAt` (timestamp), `featured` (boolean default false), `downloadCount` (integer default 0), `configSnippets` (jsonb)
  - Add `users` table (id, githubId, username, displayName, avatarUrl, createdAt) — empty now, avoids migration later
  - Fix `serverTags` composite primary key
- `pnpm db:push`

### 1.2 Seed Script & Search Setup

- **Create `src/db/seed.ts`** — hardcoded array of 50-100 real servers from official MCP repos + awesome-mcp-servers. Categories: developer-tools, databases, web-automation, cloud-infrastructure, ai-ml, communication, productivity, data-search, media, integrations. Tags: official, community, stdio, sse, typescript, python, node, docker.
- **Create `src/lib/meilisearch-setup.ts`** — configure index (searchableAttributes: name/description/author/npmPackage/tags; filterableAttributes: category/tags/status/featured; sortableAttributes: githubStars/name/createdAt)
- **Create `src/db/sync-search.ts`** — sync all active servers from PostgreSQL to Meilisearch
- Add scripts: `db:seed`, `search:setup`, `search:sync`. Add `tsx` dev dependency.

### 1.3 API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/servers` | GET | List servers with `?category=&featured=&page=&limit=&sort=` |
| `/api/search` | GET | Meilisearch proxy with `?q=&category=&page=&limit=` |
| `/api/servers/[slug]` | GET | Single server detail by slug |
| `/api/categories` | GET | All categories with server counts |

### 1.4 Wire Components & Pages

- **`server-card.tsx`** — accept slug, author, githubStars, tags, featured; link to `/servers/${slug}`
- **`search-bar.tsx`** — navigate to `/servers?q=...` on submit
- **`category-filter.tsx`** — accept dynamic categories, wire to URL params
- **Create `pagination.tsx`** and **`copy-button.tsx`** (install command)
- **`src/app/page.tsx`** — fetch featured servers + categories from DB (server component)
- **`src/app/servers/page.tsx`** — async server component, reads searchParams, queries DB or Meilisearch
- **Rename `[id]` to `[slug]`** — full detail page with `generateMetadata` for SEO
- **Create `src/app/docs/page.tsx`** — static API docs page

### Phase 1 Deliverable

A deployed registry with 50-100 real servers, category browsing, instant search, server detail pages with SEO, and a public API.

---

## Phase 2: Config Snippets & MCP Validation (The Differentiators)

**Goal:** Every server detail page shows one-click install configs for 4 clients. Validated servers display actual capabilities.

- **Create `src/lib/config-generator.ts`** — generate config snippets for Claude Desktop, Cursor, Windsurf, VS Code Copilot (each has different JSON shape and config path)
- **Create `src/components/config-snippets.tsx`** — tabbed UI with copy button, OS-aware config paths
- **Implement `src/lib/mcp-validator.ts`** — spawn server via `@modelcontextprotocol/sdk`, call `listTools/listResources/listPrompts`, store results in `capabilities` jsonb column
- **Create `POST /api/servers/[slug]/validate`** — trigger validation, update status to `validated`
- **Display capabilities** on detail page (tools, resources, prompts with descriptions)
- **"Validated" badge** on server cards

---

## Phase 3: Auth, Submissions & Community

**Goal:** Users submit servers, track their submissions, and the registry starts tracking popularity.

- **NextAuth v5 + GitHub OAuth** — `src/lib/auth.ts`, upsert to `users` table
- **Wire `POST /api/servers`** — authenticated, creates with `status: 'pending'`, triggers async validation
- **User dashboard** at `/dashboard` — submitted servers with status
- **Install tracking** — `POST /api/servers/[slug]/install` increments `downloadCount`

---

## Phase 4: Network Effects & Ecosystem

**Goal:** Become the canonical registry that tools integrate with.

- **Publish CLI:** `npx mcp-registry publish` for server authors
- **Versioned public API** (`/api/v1/`) with OpenAPI spec, rate limiting
- **Automated validation pipeline** — scheduled re-validation, health badges
- **Community features** — stars, reviews, trending/new sections, RSS feed
- **Integration partnerships** — Claude Desktop, Cursor, Windsurf plugins

---

## Schema Plan (All Phases)

Extend schema once in Phase 1 to avoid migrations:

| Column | Type | Phase Used |
|--------|------|-----------|
| `slug` | varchar unique | 1 |
| `githubStars` | integer | 1 |
| `status` | varchar default 'pending' | 1-3 |
| `featured` | boolean default false | 1 |
| `transportType` | varchar | 2 |
| `capabilities` | jsonb | 2 |
| `validatedAt` | timestamp | 2 |
| `downloadCount` | integer default 0 | 3 |
| `configSnippets` | jsonb | 2 |
| `users` table | full table | 3 |

---

## Verification (Phase 1)

1. `docker compose up -d` — PostgreSQL + Meilisearch running
2. `pnpm db:push` — schema synced without errors
3. `pnpm db:seed` — 50+ servers in DB, check with `pnpm db:studio`
4. `pnpm search:setup && pnpm search:sync` — Meilisearch indexed
5. `pnpm dev` — browse `/`, `/servers`, `/servers/{slug}`, `/servers?q=filesystem`, `/servers?category=developer-tools`
6. `curl localhost:3000/api/servers` — returns JSON with pagination
7. `curl localhost:3000/api/search?q=file` — returns search hits
8. `pnpm build` — production build succeeds
