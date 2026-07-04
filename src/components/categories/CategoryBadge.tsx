import Link from "next/link";
import { getCategoryBySlug } from "@/lib/categories";

type CategoryBadgeProps = {
  slug: string | null;
  name?: string | null;
  size?: "sm" | "md";
};

export function CategoryBadge({ slug, name, size = "sm" }: CategoryBadgeProps) {
  const category = slug ? getCategoryBySlug(slug) : null;
  const label = name ?? category?.nameKo ?? "미분류";
  const color = category?.color ?? "#6b7280";
  const icon = category?.icon ?? "📝";

  const sizeClass = size === "md" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${sizeClass}`}
      style={{ backgroundColor: `${color}22`, color }}
    >
      <span>{icon}</span>
      {label}
    </span>
  );
}

type CategoryLinkProps = {
  slug: string;
  nameKo: string;
  icon: string;
  color: string;
  count?: number;
  description?: string;
};

export function CategoryCard({
  slug,
  nameKo,
  icon,
  color,
  count = 0,
  description,
}: CategoryLinkProps) {
  return (
    <Link
      href={`/categories/${slug}`}
      className="group block rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
          style={{ backgroundColor: `${color}18` }}
        >
          {icon}
        </div>
        <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {count}건
        </span>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {nameKo}
      </h3>
      {description && (
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{description}</p>
      )}
    </Link>
  );
}
