import { db } from "@/db";
import { servers } from "@/db/schema";
import { isVisible } from "@/lib/server-visibility";
import { desc } from "drizzle-orm";

export async function GET() {
  const recentServers = await db
    .select()
    .from(servers)
    .where(isVisible())
    .orderBy(desc(servers.createdAt))
    .limit(50);

  const baseUrl = process.env.NEXTAUTH_URL ?? "https://mcp-registry.example.com";

  const items = recentServers
    .map(
      (s) => `    <item>
      <title>${escapeXml(s.name)}</title>
      <link>${baseUrl}/servers/${s.slug}</link>
      <description>${escapeXml(s.description)}</description>
      <author>${escapeXml(s.author ?? "Unknown")}</author>
      <category>${escapeXml(s.category)}</category>
      <pubDate>${s.createdAt.toUTCString()}</pubDate>
      <guid>${baseUrl}/servers/${s.slug}</guid>
    </item>`,
    )
    .join("\n");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>MCP Registry — New Servers</title>
    <link>${baseUrl}</link>
    <description>Recently added MCP servers</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
