import { RecordList } from "@/components/records/RecordCard";
import { listRecords } from "@/lib/records";

export default async function InboxPage() {
  const pending = await listRecords({ aiStatus: "pending", limit: 100 });
  const review = await listRecords({ aiStatus: "review_needed", limit: 100 });
  const items = [...pending, ...review].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">인박스</h1>
        <p className="mt-2 text-sm text-zinc-500">
          분류 신뢰도가 낮거나 검토가 필요한 기록입니다. 확인 후 카테고리를 수정할 수
          있습니다.
        </p>
      </header>

      <RecordList
        records={items}
        showStatus
        emptyMessage="검토할 기록이 없습니다. 모든 메모가 잘 분류되었어요!"
      />
    </div>
  );
}
