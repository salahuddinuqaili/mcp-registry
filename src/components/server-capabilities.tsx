interface Tool {
  name: string;
  description?: string;
}

interface Resource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

interface Prompt {
  name: string;
  description?: string;
  arguments?: Array<{ name: string; description?: string; required?: boolean }>;
}

interface Capabilities {
  tools?: Tool[];
  resources?: Resource[];
  prompts?: Prompt[];
  serverInfo?: { name: string; version: string };
}

interface ServerCapabilitiesProps {
  capabilities: Capabilities;
}

export function ServerCapabilities({ capabilities }: ServerCapabilitiesProps) {
  const hasSomething =
    (capabilities.tools?.length ?? 0) > 0 ||
    (capabilities.resources?.length ?? 0) > 0 ||
    (capabilities.prompts?.length ?? 0) > 0;

  if (!hasSomething) return null;

  return (
    <div className="mb-8">
      <h2 className="mb-3 text-sm font-semibold text-[var(--color-text-muted)]">
        Capabilities
        {capabilities.serverInfo && (
          <span className="ml-2 font-normal">(v{capabilities.serverInfo.version})</span>
        )}
      </h2>

      <div className="space-y-4">
        {capabilities.tools && capabilities.tools.length > 0 && (
          <CapabilitySection
            title="Tools"
            count={capabilities.tools.length}
            items={capabilities.tools.map((t) => ({ name: t.name, description: t.description }))}
          />
        )}

        {capabilities.resources && capabilities.resources.length > 0 && (
          <CapabilitySection
            title="Resources"
            count={capabilities.resources.length}
            items={capabilities.resources.map((r) => ({
              name: r.name,
              description: r.description,
            }))}
          />
        )}

        {capabilities.prompts && capabilities.prompts.length > 0 && (
          <CapabilitySection
            title="Prompts"
            count={capabilities.prompts.length}
            items={capabilities.prompts.map((p) => ({ name: p.name, description: p.description }))}
          />
        )}
      </div>
    </div>
  );
}

function CapabilitySection({
  title,
  count,
  items,
}: {
  title: string;
  count: number;
  items: Array<{ name: string; description?: string }>;
}) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <h3 className="mb-2 text-sm font-medium">
        {title} <span className="text-[var(--color-text-muted)]">({count})</span>
      </h3>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.name} className="flex gap-3 text-sm">
            <code className="shrink-0 text-[var(--color-primary)]">{item.name}</code>
            {item.description && (
              <span className="text-[var(--color-text-muted)]">{item.description}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
