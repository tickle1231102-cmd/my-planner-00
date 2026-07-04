import { NextResponse } from "next/server";
import {
  deleteRecord,
  getRecordById,
  reclassifyRecord,
  updateRecordCategory,
} from "@/lib/records";
import type { CategorySlug } from "@/lib/categories";
import { CATEGORIES } from "@/lib/categories";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const record = await getRecordById(id);

    if (!record) {
      return NextResponse.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
    }

    return NextResponse.json({ record });
  } catch (error) {
    console.error("GET /api/records/[id]", error);
    return NextResponse.json({ error: "기록을 불러오지 못했습니다." }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    if (body.action === "reclassify") {
      const record = await reclassifyRecord(id);
      if (!record) {
        return NextResponse.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
      }
      return NextResponse.json({ record });
    }

    if (body.categorySlug) {
      const valid = CATEGORIES.some((c) => c.slug === body.categorySlug);
      if (!valid) {
        return NextResponse.json({ error: "유효하지 않은 카테고리입니다." }, { status: 400 });
      }

      const record = await updateRecordCategory(id, body.categorySlug as CategorySlug);
      if (!record) {
        return NextResponse.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
      }
      return NextResponse.json({ record });
    }

    return NextResponse.json({ error: "지원하지 않는 요청입니다." }, { status: 400 });
  } catch (error) {
    console.error("PATCH /api/records/[id]", error);
    return NextResponse.json({ error: "기록을 수정하지 못했습니다." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const deleted = await deleteRecord(id);

    if (!deleted) {
      return NextResponse.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/records/[id]", error);
    return NextResponse.json({ error: "기록을 삭제하지 못했습니다." }, { status: 500 });
  }
}
