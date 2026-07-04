import { nanoid } from "nanoid";
import { desc, eq, and, like, sql } from "drizzle-orm";
import { ensureDb } from "@/lib/db";
import { records, categories } from "@/lib/db/schema";
import { classifyMemo, getAiStatus } from "@/lib/classifier";
import type { CategorySlug } from "@/lib/categories";

export type RecordWithCategory = {
  id: string;
  content: string;
  contentType: string;
  categoryId: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  subCategoryId: string | null;
  aiConfidence: number | null;
  aiStatus: string;
  aiReason: string | null;
  createdAt: string;
  updatedAt: string;
};

function now(): string {
  return new Date().toISOString();
}

export async function createRecord(content: string): Promise<RecordWithCategory> {
  const db = await ensureDb();
  const classification = classifyMemo(content);
  const aiStatus = getAiStatus(classification.confidence);
  const id = nanoid();
  const timestamp = now();

  await db.insert(records).values({
    id,
    content: content.trim(),
    contentType: "text",
    categoryId: classification.categorySlug,
    aiConfidence: classification.confidence,
    aiStatus,
    aiReason: classification.reason,
    createdAt: timestamp,
    updatedAt: timestamp,
  });

  return (await getRecordById(id))!;
}

export async function getRecordById(id: string): Promise<RecordWithCategory | null> {
  const db = await ensureDb();
  const rows = await db
    .select({
      id: records.id,
      content: records.content,
      contentType: records.contentType,
      categoryId: records.categoryId,
      categorySlug: categories.slug,
      categoryName: categories.nameKo,
      subCategoryId: records.subCategoryId,
      aiConfidence: records.aiConfidence,
      aiStatus: records.aiStatus,
      aiReason: records.aiReason,
      createdAt: records.createdAt,
      updatedAt: records.updatedAt,
    })
    .from(records)
    .leftJoin(categories, eq(records.categoryId, categories.id))
    .where(eq(records.id, id))
    .limit(1);

  return rows[0] ?? null;
}

export type ListRecordsOptions = {
  categorySlug?: string;
  aiStatus?: string;
  search?: string;
  limit?: number;
};

export async function listRecords(
  options: ListRecordsOptions = {},
): Promise<RecordWithCategory[]> {
  const db = await ensureDb();
  const { categorySlug, aiStatus, search, limit = 50 } = options;

  const conditions = [];
  if (categorySlug) {
    conditions.push(eq(categories.slug, categorySlug));
  }
  if (aiStatus) {
    conditions.push(eq(records.aiStatus, aiStatus));
  }
  if (search) {
    conditions.push(like(records.content, `%${search}%`));
  }

  const query = db
    .select({
      id: records.id,
      content: records.content,
      contentType: records.contentType,
      categoryId: records.categoryId,
      categorySlug: categories.slug,
      categoryName: categories.nameKo,
      subCategoryId: records.subCategoryId,
      aiConfidence: records.aiConfidence,
      aiStatus: records.aiStatus,
      aiReason: records.aiReason,
      createdAt: records.createdAt,
      updatedAt: records.updatedAt,
    })
    .from(records)
    .leftJoin(categories, eq(records.categoryId, categories.id))
    .orderBy(desc(records.createdAt))
    .limit(limit);

  if (conditions.length > 0) {
    return query.where(and(...conditions));
  }

  return query;
}

export async function updateRecordCategory(
  id: string,
  categorySlug: CategorySlug,
): Promise<RecordWithCategory | null> {
  const db = await ensureDb();
  const timestamp = now();

  await db
    .update(records)
    .set({
      categoryId: categorySlug,
      aiStatus: "manual",
      aiReason: "사용자가 직접 분류를 변경했습니다.",
      updatedAt: timestamp,
    })
    .where(eq(records.id, id));

  return getRecordById(id);
}

export async function reclassifyRecord(id: string): Promise<RecordWithCategory | null> {
  const db = await ensureDb();
  const existing = await getRecordById(id);
  if (!existing) return null;

  const classification = classifyMemo(existing.content);
  const aiStatus = getAiStatus(classification.confidence);
  const timestamp = now();

  await db
    .update(records)
    .set({
      categoryId: classification.categorySlug,
      aiConfidence: classification.confidence,
      aiStatus,
      aiReason: classification.reason,
      updatedAt: timestamp,
    })
    .where(eq(records.id, id));

  return getRecordById(id);
}

export async function deleteRecord(id: string): Promise<boolean> {
  const db = await ensureDb();
  const result = await db.delete(records).where(eq(records.id, id));
  return result.rowsAffected > 0;
}

export async function getCategoryStats(): Promise<
  { slug: string; nameKo: string; count: number }[]
> {
  const db = await ensureDb();
  const rows = await db
    .select({
      slug: categories.slug,
      nameKo: categories.nameKo,
      count: sql<number>`count(${records.id})`.mapWith(Number),
    })
    .from(categories)
    .leftJoin(records, eq(records.categoryId, categories.id))
    .groupBy(categories.slug, categories.nameKo)
    .orderBy(categories.sortOrder);

  return rows;
}

export async function getInboxCount(): Promise<number> {
  const db = await ensureDb();
  const rows = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(records)
    .where(
      sql`${records.aiStatus} IN ('pending', 'review_needed')`,
    );
  return rows[0]?.count ?? 0;
}
