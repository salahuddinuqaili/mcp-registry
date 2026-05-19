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
