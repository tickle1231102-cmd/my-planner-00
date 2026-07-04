import { CategoryCard } from "@/components/categories/CategoryBadge";
import { CATEGORIES } from "@/lib/categories";
import { getCategoryStats } from "@/lib/records";

export default async function CategoriesPage() {
  const stats = await getCategoryStats();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">카테고리</h1>
        <p className="mt-2 text-sm text-zinc-500">
          6개 대분류로 기록을 정리합니다. 세부 카테고리는 추후 추가할 예정입니다.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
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
              description={cat.description}
            />
          );
        })}
      </div>
    </div>
  );
}
