import Link from "next/link";
import { HealthDot } from "./health-dot";

interface ServerCardProps {
  slug: string;
  name: string;
  description: string;
  category: string;
  installCommand: string;
  author?: string | null;
  githubStars?: number | null;
  tags?: string[];
  featured?: boolean;
  status?: string;
  downloadCount?: number;
  validatedAt?: Date | string | null;
}

export function ServerCard({
  slug,
  name,
  description,
  category,
  installCommand,
  author,
  githubStars,
  tags,
  featured,
  status,
  downloadCount,
  validatedAt,
}: ServerCardProps) {
  return (
    <Link
      href={`/servers/${slug}`}
      className="block rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-primary)]"
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HealthDot validatedAt={validatedAt ?? null} />
          <h3 className="text-lg font-semibold">{name}</h3>
          {status === "validated" && (
            <span className="rounded-full bg-green-700 px-2 py-0.5 text-xs text-white">
              Validated
            </span>
          )}
          {featured && (
            <span className="rounded-full bg-[var(--color-accent)] px-2 py-0.5 text-xs text-white">
              Featured
            </span>
          )}
        </div>
        <span className="rounded-full bg-[var(--color-border)] px-2 py-0.5 text-xs text-[var(--color-text-muted)]">
          {category}
        </span>
      </div>
      {author && <p className="mb-1 text-xs text-[var(--color-text-muted)]">by {author}</p>}
      <p className="mb-3 text-sm text-[var(--color-text-muted)]">{description}</p>
      <div className="flex items-center justify-between">
        <code className="block rounded bg-[var(--color-background)] px-3 py-1.5 text-xs text-[var(--color-text-muted)]">
          {installCommand}
        </code>
        <div className="ml-2 flex shrink-0 gap-3 text-xs text-[var(--color-text-muted)]">
          {githubStars != null && githubStars > 0 && (
            <span>{githubStars.toLocaleString()} stars</span>
          )}
          {downloadCount != null && downloadCount > 0 && (
            <span>{downloadCount.toLocaleString()} installs</span>
          )}
        </div>
      </div>
      {tags && tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-[var(--color-background)] px-2 py-0.5 text-xs text-[var(--color-text-muted)]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
