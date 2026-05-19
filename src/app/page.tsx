import { SearchBar } from "@/components/search-bar";

export function HomePage() {
  return (
    <div>
      <section className="py-16 text-center">
        <h1 className="mb-4 text-5xl font-bold">Discover MCP Servers</h1>
        <p className="mb-8 text-lg text-[var(--color-text-muted)]">
          Find, share, and validate Model Context Protocol servers
        </p>
        <div className="mx-auto max-w-xl">
          <SearchBar />
        </div>
      </section>

      <section className="py-12">
        <h2 className="mb-6 text-2xl font-semibold">Featured Servers</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* TODO: Fetch and render featured servers */}
          <p className="text-[var(--color-text-muted)]">Coming soon...</p>
        </div>
      </section>

      <section className="py-12">
        <h2 className="mb-6 text-2xl font-semibold">Categories</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {["Tools", "Resources", "Prompts", "Integrations"].map((cat) => (
            <div
              key={cat}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-center"
            >
              {cat}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export { HomePage as default };
