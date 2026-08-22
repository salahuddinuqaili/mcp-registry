import { inArray } from "drizzle-orm";
import { servers } from "../db/schema";

/**
 * Statuses that count as publicly listed.
 *
 * "validated" is a stronger state than "active", not a different kind of thing —
 * it is what a successful MCP validation promotes a server to. Listing queries
 * must accept both, or validating a server would remove it from the site.
 */
export const VISIBLE_STATUSES = ["active", "validated"] as const;

/** Drizzle predicate for listing queries. */
export const isVisible = () => inArray(servers.status, [...VISIBLE_STATUSES]);

/** Equivalent filter for Meilisearch queries. */
export const VISIBLE_STATUS_FILTER = `status IN [${VISIBLE_STATUSES.map((s) => `"${s}"`).join(", ")}]`;
