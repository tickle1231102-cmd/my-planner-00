import { notFound } from "next/navigation";
import { getRecordById } from "@/lib/records";
import { RecordDetail } from "@/components/records/RecordDetail";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function RecordPage({ params }: PageProps) {
  const { id } = await params;
  const record = await getRecordById(id);

  if (!record) {
    notFound();
  }

  return <RecordDetail record={record} />;
}
