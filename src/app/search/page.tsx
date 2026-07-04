"use client";

import { useState } from "react";
import { RecordList } from "@/components/records/RecordCard";
import type { RecordItem } from "@/components/records/RecordCard";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<RecordItem[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/records?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data.items ?? []);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">검색</h1>
        <p className="mt-2 text-sm text-zinc-500">저장된 메모 내용을 검색합니다.</p>
      </header>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="검색어를 입력하세요"
          className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="rounded-xl bg-zinc-900 px-4 py-3 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {loading ? "..." : "검색"}
        </button>
      </form>

      {searched && (
        <RecordList
          records={results}
          emptyMessage={`'${query}'에 대한 검색 결과가 없습니다.`}
        />
      )}
    </div>
  );
}
