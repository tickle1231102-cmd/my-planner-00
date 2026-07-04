import { eq } from "drizzle-orm";
import type { LibSQLDatabase } from "drizzle-orm/libsql";
import { CATEGORIES } from "@/lib/categories";
import * as schema from "./schema";

export async function seedCategories(
  db: LibSQLDatabase<typeof schema>,
): Promise<void> {
  for (const [index, category] of CATEGORIES.entries()) {
    const existing = await db
      .select()
      .from(schema.categories)
      .where(eq(schema.categories.slug, category.slug))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(schema.categories).values({
        id: category.slug,
        slug: category.slug,
        nameKo: category.nameKo,
        sortOrder: index,
      });
    }
  }
}
