import { QuickCapture } from "@/components/capture/QuickCapture";
import { RecordList } from "@/components/records/RecordCard";
import { CategoryCard } from "@/components/categories/CategoryBadge";
import { listRecords, getCategoryStats, getInboxCount } from "@/lib/records";
import { CATEGORIES } from "@/lib/categories";
import Link from "next/link";

export default async function HomePage() {
  const [recentRecords, stats, inboxCount] = await Promise.all([
    listRecords({ limit: 5 }),
    getCategoryStats(),
    getInboxCount(),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm text-zinc-500">오늘의 기록</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
          무엇이든 적어보세요
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          마구잡이로 적은 메모를 키워드 분석으로 6개 카테고리에 자동 분류합니다.
        </p>
      </header>

      <QuickCapture autoFocus />

      {inboxCount > 0 && (
        <Link
          href="/inbox"
          className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 transition hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <span>📥 검토가 필요한 기록 {inboxCount}건</span>
          <span>→</span>
        </Link>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">최근 기록</h2>
          <Link href="/records" className="text-sm text-zinc-500 hover:text-zinc-800">
            전체 보기
          </Link>
        </div>
        <RecordList records={recentRecords} />
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">카테고리</h2>
          <Link href="/categories" className="text-sm text-zinc-500 hover:text-zinc-800">
            전체 보기
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map((cat) => {
            const stat = stats.find((s) => s.slug === cat.slug);
            return (
              <CategoryCard
                key={cat.slug}
                slug={cat.slug}
                nameKo={cat.nameKo}
                icon={cat.icon}
                color={cat.color}
                count={stat?.count ?? 0}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
