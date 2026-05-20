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
          <label htmlFor="server-name" className="mb-2 block text-sm font-medium">
            Server Name
          </label>
          <input
            id="server-name"
            type="text"
            placeholder="my-mcp-server"
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
          />
        </div>
        <div>
          <label htmlFor="description" className="mb-2 block text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            rows={3}
            placeholder="What does your server do?"
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
          />
        </div>
        <div>
          <label htmlFor="repo-url" className="mb-2 block text-sm font-medium">
            Repository URL
          </label>
          <input
            id="repo-url"
            type="url"
            placeholder="https://github.com/..."
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
          />
        </div>
        <div>
          <label htmlFor="install-command" className="mb-2 block text-sm font-medium">
            Install Command
          </label>
          <input
            id="install-command"
            type="text"
            placeholder="npx @scope/server-name"
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
          />
        </div>
        <div>
          <label htmlFor="category" className="mb-2 block text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2"
          >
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
