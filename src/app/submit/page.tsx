export function SubmitPage() {
  // TODO: Wire up form submission to API route
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold">Submit a Server</h1>
      <p className="mb-8 text-[var(--color-text-muted)]">
        Share your MCP server with the community.
      </p>

      <form className="space-y-6">
        <div>
          <label className="mb-2 block text-sm font-medium">Server Name</label>
          <input
            type="text"
            placeholder="my-mcp-server"
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Description</label>
          <textarea
            rows={3}
            placeholder="What does your server do?"
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Repository URL</label>
          <input
            type="url"
            placeholder="https://github.com/..."
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Install Command</label>
          <input
            type="text"
            placeholder="npx @scope/server-name"
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Category</label>
          <select className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2">
            <option>Tools</option>
            <option>Resources</option>
            <option>Prompts</option>
            <option>Integrations</option>
          </select>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-[var(--color-primary)] px-6 py-2 font-medium text-white hover:bg-[var(--color-primary-hover)]"
        >
          Submit Server
        </button>
      </form>
    </div>
  );
}

export { SubmitPage as default };
