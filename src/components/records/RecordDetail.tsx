"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CategoryBadge } from "@/components/categories/CategoryBadge";
import { CATEGORIES } from "@/lib/categories";
import Link from "next/link";

type RecordDetailProps = {
  record: {
    id: string;
    content: string;
    categorySlug: string | null;
    categoryName: string | null;
    aiConfidence: number | null;
    aiStatus: string;
    aiReason: string | null;
    createdAt: string;
    updatedAt: string;
  };
};

export function RecordDetail({ record }: RecordDetailProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(record);

  async function updateCategory(slug: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/records/${current.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categorySlug: slug }),
      });
      const data = await res.json();
      if (res.ok) {
        setCurrent(data.record);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function reclassify() {
    setLoading(true);
    try {
      const res = await fetch(`/api/records/${current.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reclassify" }),
      });
      const data = await res.json();
      if (res.ok) {
        setCurrent(data.record);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm("이 기록을 삭제할까요?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/records/${current.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/records");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <Link href="/records" className="text-sm text-zinc-500 hover:text-zinc-800">
          ← 기록 목록
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <CategoryBadge
            slug={current.categorySlug}
            name={current.categoryName}
            size="md"
          />
          {current.aiConfidence != null && (
            <span className="text-sm text-zinc-500">
              신뢰도 {Math.round(current.aiConfidence * 100)}%
            </span>
          )}
        </div>
      </header>

      <article className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="whitespace-pre-wrap text-base leading-relaxed">{current.content}</p>
        <p className="mt-4 text-xs text-zinc-400">
          {new Date(current.createdAt).toLocaleString("ko-KR")}
        </p>
      </article>

      {current.aiReason && (
        <section className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <h2 className="text-sm font-semibold">분류 근거</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{current.aiReason}</p>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">카테고리 변경</h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              disabled={loading || current.categorySlug === cat.slug}
              onClick={() => updateCategory(cat.slug)}
              className="rounded-xl border border-zinc-200 px-3 py-2 text-sm transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              {cat.icon} {cat.nameKo}
            </button>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reclassify}
          disabled={loading}
          className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          다시 자동 분류
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="rounded-xl border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/30"
        >
          삭제
        </button>
      </div>
    </div>
  );
}
