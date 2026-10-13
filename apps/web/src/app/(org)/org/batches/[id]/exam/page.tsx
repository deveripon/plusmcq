import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { BatchExamForm } from "@/features/org/batch-views";

type Props = PageProps<"/org/batches/[id]/exam">;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).examTitle };
}

export default async function BatchExamPage(props: Props) {
  const { id } = await props.params;
  const [c, batch] = await Promise.all([getCopy(orgCopy), api.org.batch(id)]);
  if (!batch) notFound();
  return (
    <Screen width="narrow">
      <PageHeader title={c.examTitle} subtitle={`${batch.name} · ${c.examSub}`} back={`/org/batches/${id}`} backLabel={batch.name} />
      <BatchExamForm batch={batch} />
    </Screen>
  );
}
