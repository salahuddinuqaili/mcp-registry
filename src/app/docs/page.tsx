import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "API Documentation | MCP Registry",
  description: "Public API documentation for the MCP Registry",
};

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-2 text-3xl font-bold">API Documentation</h1>
      <p className="mb-8 text-[var(--color-text-muted)]">
        The MCP Registry provides a public read-only API for discovering MCP servers.
      </p>

      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold">Base URL (v1)</h2>
        <code className="block rounded-lg bg-[var(--color-surface)] p-4 text-sm">
          https://mcp-registry.example.com/api/v1
        </code>
        <p className="mt-3 text-sm text-[var(--color-text-muted)]">
          The v1 API is rate-limited to 100 requests per minute per IP. Responses include
          <code className="mx-1 rounded bg-[var(--color-surface)] px-1">X-RateLimit-Limit</code>
          and
          <code className="mx-1 rounded bg-[var(--color-surface)] px-1">X-RateLimit-Remaining</code>
          headers. Legacy routes at{" "}
          <code className="mx-1 rounded bg-[var(--color-surface)] px-1">/api/*</code> continue to
          work but are not versioned.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold">Endpoints</h2>

        <div className="space-y-8">
          <Endpoint
            method="GET"
            path="/api/v1/servers"
            description="List servers with optional filtering, sorting, and pagination."
            params={[
              {
                name: "category",
                type: "string",
                description: "Filter by category slug (e.g. developer-tools)",
              },
              {
                name: "featured",
                type: "boolean",
                description: 'Filter to featured servers only (set to "true")',
              },
              {
                name: "sort",
                type: "string",
                description: 'Sort by: "githubStars" (default), "name", "createdAt"',
              },
              { name: "page", type: "number", description: "Page number (default: 1)" },
              {
                name: "limit",
                type: "number",
                description: "Results per page (default: 20, max: 50)",
              },
            ]}
            example={`{
  "servers": [{ "id": "...", "name": "Filesystem", "slug": "filesystem", ... }],
  "pagination": { "page": 1, "limit": 20, "total": 85, "totalPages": 5 }
}`}
          />

          <Endpoint
            method="GET"
            path="/api/v1/search"
            description="Full-text search across servers powered by Meilisearch."
            params={[
              { name: "q", type: "string", description: "Search query (required)" },
              { name: "category", type: "string", description: "Filter by category slug" },
              { name: "page", type: "number", description: "Page number (default: 1)" },
              {
                name: "limit",
                type: "number",
                description: "Results per page (default: 20, max: 50)",
              },
            ]}
            example={`{
  "query": "file",
  "hits": [{ "name": "Filesystem", "slug": "filesystem", ... }],
  "totalHits": 3,
  "page": 1,
  "limit": 20
}`}
          />

          <Endpoint
            method="GET"
            path="/api/servers/:slug"
            description="Get a single server by its slug."
            params={[]}
            example={`{
  "id": "...",
  "name": "GitHub",
  "slug": "github",
  "description": "Interact with GitHub repositories...",
  "author": "Anthropic",
  "githubStars": 15200,
  "tags": ["official", "stdio", "typescript", "node"],
  ...
}`}
          />

          <Endpoint
            method="GET"
            path="/api/v1/categories"
            description="List all categories with the count of servers in each."
            params={[]}
            example={`{
  "categories": [
    { "name": "Developer Tools", "slug": "developer-tools", "serverCount": 15 },
    { "name": "Databases", "slug": "databases", "serverCount": 12 },
    ...
  ]
}`}
          />
        </div>
      </section>
    </div>
  );
}

interface Param {
  name: string;
  type: string;
  description: string;
}

function Endpoint({
  method,
  path,
  description,
  params,
  example,
}: {
  method: string;
  path: string;
  description: string;
  params: Param[];
  example: string;
}) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] p-6">
      <div className="mb-2 flex items-center gap-3">
        <span className="rounded bg-green-900 px-2 py-0.5 text-xs font-bold text-green-300">
          {method}
        </span>
        <code className="text-sm font-semibold">{path}</code>
      </div>
      <p className="mb-4 text-sm text-[var(--color-text-muted)]">{description}</p>

      {params.length > 0 && (
        <div className="mb-4">
          <h4 className="mb-2 text-xs font-semibold text-[var(--color-text-muted)]">
            Query Parameters
          </h4>
          <div className="space-y-1">
            {params.map((p) => (
              <div key={p.name} className="flex gap-3 text-sm">
                <code className="shrink-0 text-[var(--color-primary)]">{p.name}</code>
                <span className="shrink-0 text-xs text-[var(--color-text-muted)]">({p.type})</span>
                <span className="text-[var(--color-text-muted)]">{p.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h4 className="mb-2 text-xs font-semibold text-[var(--color-text-muted)]">
          Example Response
        </h4>
        <pre className="overflow-x-auto rounded bg-[var(--color-surface)] p-3 text-xs">
          {example}
        </pre>
      </div>
    </div>
  );
}
