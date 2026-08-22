import { ConfigSnippets } from "@/components/config-snippets";
import { InstallButton } from "@/components/install-button";
import { ServerCapabilities } from "@/components/server-capabilities";
import { StarButton } from "@/components/star-button";
import { db } from "@/db";
import { serverTags, servers, stars, tags, users } from "@/db/schema";
import { auth } from "@/lib/auth";
import { and, count, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
}

async function getServer(slug: string) {
  const [server] = await db.select().from(servers).where(eq(servers.slug, slug)).limit(1);
  if (!server) return null;

  const tagRows = await db
    .select({ name: tags.name })
    .from(serverTags)
    .innerJoin(tags, eq(serverTags.tagId, tags.id))
    .where(eq(serverTags.serverId, server.id));

  return { ...server, tags: tagRows.map((t) => t.name) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const server = await getServer(slug);
  if (!server) return { title: "Server Not Found | MCP Registry" };

  return {
    title: `${server.name} | MCP Registry`,
    description: server.description,
    openGraph: {
      title: `${server.name} — MCP Server`,
      description: server.description,
      type: "website",
    },
  };
}

export default async function ServerDetailPage({ params }: Props) {
  const { slug } = await params;
  const server = await getServer(slug);
  if (!server) notFound();

  const session = await auth();
  const [{ starCount }] = await db
    .select({ starCount: count() })
    .from(stars)
    .where(eq(stars.serverId, server.id));

  let userStarred = false;
  if (session?.user?.name) {
    const [dbUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, session.user.name))
      .limit(1);
    if (dbUser) {
      const [existing] = await db
        .select({ userId: stars.userId })
        .from(stars)
        .where(and(eq(stars.userId, dbUser.id), eq(stars.serverId, server.id)))
        .limit(1);
      userStarred = !!existing;
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/servers"
        className="mb-6 inline-block text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
      >
        &larr; Back to servers
      </Link>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{server.name}</h1>
            {server.status === "validated" && (
              <span className="rounded-full bg-green-700 px-2 py-0.5 text-xs text-white">
                Validated
              </span>
            )}
            {server.featured && (
              <span className="rounded-full bg-[var(--color-accent)] px-2 py-0.5 text-xs text-white">
                Featured
              </span>
            )}
          </div>
          {server.author && (
            <p className="mt-1 text-[var(--color-text-muted)]">by {server.author}</p>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm text-[var(--color-text-muted)]">
          {server.githubStars != null && server.githubStars > 0 && (
            <span>{server.githubStars.toLocaleString()} gh stars</span>
          )}
          {server.downloadCount > 0 && (
            <span>{server.downloadCount.toLocaleString()} installs</span>
          )}
          <StarButton
            slug={server.slug}
            initialStarCount={starCount}
            initialStarred={userStarred}
            isAuthenticated={!!session?.user}
          />
        </div>
      </div>

      <p className="mb-8 text-lg text-[var(--color-text-muted)]">{server.description}</p>

      {server.installCommand && (
        <div className="mb-8">
          <h2 className="mb-2 text-sm font-semibold text-[var(--color-text-muted)]">
            Install Command
          </h2>
          <div className="flex items-center justify-between rounded-lg bg-[var(--color-surface)] p-4">
            <code className="text-sm">{server.installCommand}</code>
            <InstallButton slug={server.slug} installCommand={server.installCommand} />
          </div>
        </div>
      )}

      {server.configSnippets != null && (
        <ConfigSnippets
          snippets={
            server.configSnippets as Record<
              string,
              {
                client: string;
                clientLabel: string;
                config: Record<string, unknown>;
                configPaths: Record<"macOS" | "windows" | "linux", string>;
              }
            >
          }
        />
      )}

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div>
          <h2 className="mb-2 text-sm font-semibold text-[var(--color-text-muted)]">Category</h2>
          <Link
            href={`/servers?category=${server.category}`}
            className="text-[var(--color-primary)] hover:underline"
          >
            {server.category}
          </Link>
        </div>
        {server.npmPackage && (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-[var(--color-text-muted)]">
              npm Package
            </h2>
            <code className="text-sm">{server.npmPackage}</code>
          </div>
        )}
        {server.repositoryUrl && (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-[var(--color-text-muted)]">
              Repository
            </h2>
            <a
              href={server.repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[var(--color-primary)] hover:underline"
            >
              {server.repositoryUrl.replace("https://github.com/", "")}
            </a>
          </div>
        )}
        {server.transportType && (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-[var(--color-text-muted)]">Transport</h2>
            <span className="text-sm">{server.transportType}</span>
          </div>
        )}
      </div>

      {server.capabilities != null && (
        <ServerCapabilities capabilities={server.capabilities as Record<string, unknown>} />
      )}

      {server.tags.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-2 text-sm font-semibold text-[var(--color-text-muted)]">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {server.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[var(--color-surface)] px-3 py-1 text-sm text-[var(--color-text-muted)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
