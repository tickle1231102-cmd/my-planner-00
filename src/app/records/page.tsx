import { RecordList } from "@/components/records/RecordCard";
import { listRecords } from "@/lib/records";

export default async function RecordsPage() {
  const records = await listRecords({ limit: 100 });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">전체 기록</h1>
        <p className="mt-2 text-sm text-zinc-500">
          저장된 모든 메모를 최신순으로 보여줍니다.
        </p>
      </header>

      <RecordList records={records} showStatus />
    </div>
  );
}
