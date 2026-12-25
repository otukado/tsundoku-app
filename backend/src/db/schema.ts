import { sql } from "drizzle-orm";
import {
  foreignKey,
  index,
  integer,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  unique,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  externalAuthId: varchar("external_auth_id", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const items = pgTable(
  "items",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    title: text("title").notNull(),
    memo: text("memo").notNull().default(""),
    status: varchar("status", { length: 20 }).notNull().default("unread"),
    progressCurrent: integer("progress_current").notNull().default(0),
    progressTotal: integer("progress_total"),
    progressNote: text("progress_note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
    readAt: timestamp("read_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    unique().on(t.userId, t.url),
    unique().on(t.userId, t.id),
    index("idx_items_user_active_status_created").on(t.userId, t.deletedAt, t.status, t.createdAt),
    index("idx_items_user_updated_at").on(t.userId, t.updatedAt),
  ],
);

export const tags = pgTable(
  "tags",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 50 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique().on(t.userId, t.name), unique().on(t.userId, t.id)],
);

export const itemTags = pgTable(
  "item_tags",
  {
    userId: integer("user_id").notNull(),
    itemId: integer("item_id").notNull(),
    tagId: integer("tag_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.itemId, t.tagId] }),
    foreignKey({
      columns: [t.userId, t.itemId],
      foreignColumns: [items.userId, items.id],
      name: "item_tags_owner_item_fk",
    }).onDelete("cascade"),
    foreignKey({
      columns: [t.userId, t.tagId],
      foreignColumns: [tags.userId, tags.id],
      name: "item_tags_owner_tag_fk",
    }).onDelete("cascade"),
    index("idx_item_tags_tag_id").on(t.tagId),
  ],
);
