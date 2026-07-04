"use client";

import Link from "next/link";
import { CategoryBadge } from "@/components/categories/CategoryBadge";

export type RecordItem = {
  id: string;
  content: string;
  categorySlug: string | null;
  categoryName: string | null;
  aiConfidence: number | null;
  aiStatus: string;
  createdAt: string;
};

type RecordCardProps = {
  record: RecordItem;
  showStatus?: boolean;
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "방금 전";
  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}시간 전`;

  return date.toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusLabel(status: string): string {
  switch (status) {
    case "classified":
      return "자동 분류";
    case "review_needed":
      return "검토 필요";
    case "pending":
      return "미분류";
    case "manual":
      return "수동 분류";
    default:
      return status;
  }
}

export function RecordCard({ record, showStatus = false }: RecordCardProps) {
  return (
    <Link
      href={`/records/${record.id}`}
      className="block rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
    >
      <div className="flex flex-wrap items-center gap-2">
        <CategoryBadge slug={record.categorySlug} name={record.categoryName} />
        {showStatus && (
          <span className="text-xs text-zinc-500">{statusLabel(record.aiStatus)}</span>
        )}
        {record.aiConfidence != null && (
          <span className="text-xs text-zinc-400">
            {Math.round(record.aiConfidence * 100)}%
          </span>
        )}
      </div>
      <p className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
        {record.content}
      </p>
      <p className="mt-3 text-xs text-zinc-400">{formatDate(record.createdAt)}</p>
    </Link>
  );
}

type RecordListProps = {
  records: RecordItem[];
  emptyMessage?: string;
  showStatus?: boolean;
};

export function RecordList({
  records,
  emptyMessage = "기록이 없습니다.",
  showStatus = false,
}: RecordListProps) {
  if (records.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {records.map((record) => (
        <RecordCard key={record.id} record={record} showStatus={showStatus} />
      ))}
    </div>
  );
}
