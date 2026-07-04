import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  nameKo: text("name_ko").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const subCategories = sqliteTable("sub_categories", {
  id: text("id").primaryKey(),
  categoryId: text("category_id")
    .notNull()
    .references(() => categories.id),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
});

export const records = sqliteTable("records", {
  id: text("id").primaryKey(),
  content: text("content").notNull(),
  contentType: text("content_type").notNull().default("text"),
  categoryId: text("category_id").references(() => categories.id),
  subCategoryId: text("sub_category_id").references(() => subCategories.id),
  aiConfidence: real("ai_confidence"),
  aiStatus: text("ai_status").notNull().default("pending"),
  aiReason: text("ai_reason"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export type Category = typeof categories.$inferSelect;
export type Record = typeof records.$inferSelect;
export type NewRecord = typeof records.$inferInsert;
