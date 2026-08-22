# Decisions

## 001 — Next.js over Hono + React
A public registry needs SSR for SEO (server listings should be indexable). Next.js provides API routes, server components, and static generation in one framework. Hono is great for APIs but requires manual React SSR setup.

## 002 — Drizzle over Prisma
Drizzle is lighter, has no code generation step, and provides better TypeScript inference. Prisma's client generation adds build complexity and its query API is less flexible for complex joins.

## 003 — PostgreSQL over SQLite
A registry could grow to thousands of servers with concurrent writes from submissions. PostgreSQL handles this natively. Also provides pgvector (semantic search) and pg_trgm (fuzzy text matching) as future options.

## 004 — Meilisearch over Algolia
Self-hosted, no vendor lock-in, free. Provides typo-tolerant instant search with faceted filtering. Algolia would be faster to integrate but costs money and sends data to a third party.

## 005 — TypeScript throughout
The MCP ecosystem is TypeScript-first. The official SDK (@modelcontextprotocol/sdk) is TypeScript. Using the same language ensures seamless integration for server validation and manifest parsing.

## 006 — Single source of truth for "publicly listed"
Validation promotes a server from `active` to `validated`, but ten listing queries filtered on `active` alone, hiding validated servers site-wide. `src/lib/server-visibility.ts` now defines the status set once for both Drizzle and Meilisearch. Rejected: adding `validated` to each filter inline, which would drift again on the next status.

## 007 — Pin the Meilisearch image, trust the host in Auth.js
`getmeili/meilisearch:latest` refused to open a database written by an older engine, so the tag is pinned to `v1.53.1`. Auth.js v5 rejects all requests with `UntrustedHost` outside dev unless `trustHost` is set — required for any self-hosted deployment.
