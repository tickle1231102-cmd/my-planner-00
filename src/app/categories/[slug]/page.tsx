import { notFound } from "next/navigation";
import { listRecords } from "@/lib/records";
import { getCategoryBySlug } from "@/lib/categories";
import { RecordList } from "@/components/records/RecordCard";
import Link from "next/link";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function CategoryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const records = await listRecords({ categorySlug: slug, limit: 100 });

  return (
    <div className="space-y-6">
      <header>
        <Link href="/categories" className="text-sm text-zinc-500 hover:text-zinc-800">
          ← 카테고리
        </Link>
        <div className="mt-3 flex items-center gap-3">
          <span
            className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
            style={{ backgroundColor: `${category.color}18` }}
          >
            {category.icon}
          </span>
          <div>
            <h1 className="text-2xl font-bold">{category.nameKo}</h1>
            <p className="text-sm text-zinc-500">{category.description}</p>
          </div>
        </div>
      </header>

      <RecordList
        records={records}
        emptyMessage={`${category.nameKo} 카테고리에 기록이 없습니다.`}
      />
    </div>
  );
}
