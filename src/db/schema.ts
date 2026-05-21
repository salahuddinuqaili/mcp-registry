import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  githubId: varchar("github_id", { length: 100 }).notNull().unique(),
  username: varchar("username", { length: 255 }).notNull(),
  displayName: varchar("display_name", { length: 255 }),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const servers = pgTable("servers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description").notNull(),
  repositoryUrl: text("repository_url"),
  npmPackage: varchar("npm_package", { length: 255 }),
  installCommand: text("install_command"),
  category: varchar("category", { length: 100 }).notNull(),
  author: varchar("author", { length: 255 }),
  iconUrl: text("icon_url"),
  githubStars: integer("github_stars"),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  featured: boolean("featured").default(false).notNull(),
  transportType: varchar("transport_type", { length: 50 }),
  capabilities: jsonb("capabilities"),
  validatedAt: timestamp("validated_at"),
  downloadCount: integer("download_count").default(0).notNull(),
  configSnippets: jsonb("config_snippets"),
  submittedBy: uuid("submitted_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
});

export const tags = pgTable("tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
});

export const serverTags = pgTable(
  "server_tags",
  {
    serverId: uuid("server_id")
      .references(() => servers.id)
      .notNull(),
    tagId: uuid("tag_id")
      .references(() => tags.id)
      .notNull(),
  },
  (t) => [primaryKey({ columns: [t.serverId, t.tagId] })],
);

export const stars = pgTable(
  "stars",
  {
    userId: uuid("user_id")
      .references(() => users.id)
      .notNull(),
    serverId: uuid("server_id")
      .references(() => servers.id)
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.serverId] })],
);
