import { NextResponse } from "next/server";
import { getInboxCount } from "@/lib/records";

export async function GET() {
  try {
    const count = await getInboxCount();
    return NextResponse.json({ count });
  } catch (error) {
    console.error("GET /api/stats", error);
    return NextResponse.json({ error: "통계를 불러오지 못했습니다." }, { status: 500 });
  }
}
