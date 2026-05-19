import Link from "next/link";

interface ServerCardProps {
  id: string;
  name: string;
  description: string;
  category: string;
  installCommand: string;
}

export function ServerCard({ id, name, description, category, installCommand }: ServerCardProps) {
  return (
    <Link
      href={`/servers/${id}`}
      className="block rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-primary)]"
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-lg font-semibold">{name}</h3>
        <span className="rounded-full bg-[var(--color-border)] px-2 py-0.5 text-xs text-[var(--color-text-muted)]">
          {category}
        </span>
      </div>
      <p className="mb-3 text-sm text-[var(--color-text-muted)]">{description}</p>
      <code className="block rounded bg-[var(--color-background)] px-3 py-1.5 text-xs text-[var(--color-text-muted)]">
        {installCommand}
      </code>
    </Link>
  );
}
