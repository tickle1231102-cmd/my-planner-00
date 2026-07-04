import { NextResponse } from "next/server";
import { createRecord, listRecords } from "@/lib/records";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") ?? undefined;
    const status = searchParams.get("status") ?? undefined;
    const search = searchParams.get("q") ?? undefined;
    const limit = Number(searchParams.get("limit") ?? 50);

    const items = await listRecords({
      categorySlug: category,
      aiStatus: status,
      search,
      limit,
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("GET /api/records", error);
    return NextResponse.json({ error: "기록을 불러오지 못했습니다." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const content = typeof body.content === "string" ? body.content.trim() : "";

    if (!content) {
      return NextResponse.json({ error: "내용을 입력해주세요." }, { status: 400 });
    }

    const record = await createRecord(content);
    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    console.error("POST /api/records", error);
    return NextResponse.json({ error: "기록을 저장하지 못했습니다." }, { status: 500 });
  }
}
