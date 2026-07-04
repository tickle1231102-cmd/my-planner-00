import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { getCategoryStats } from "@/lib/records";
import { CATEGORIES } from "@/lib/categories";

export async function GET() {
  try {
    await ensureDb();
    const dbCategories = await (await ensureDb()).select().from(categories);
    const stats = await getCategoryStats();

    const items = CATEGORIES.map((cat) => {
      const stat = stats.find((s) => s.slug === cat.slug);
      return {
        ...cat,
        count: stat?.count ?? 0,
      };
    });

    return NextResponse.json({ categories: items, dbCategories });
  } catch (error) {
    console.error("GET /api/categories", error);
    return NextResponse.json({ error: "카테고리를 불러오지 못했습니다." }, { status: 500 });
  }
}
