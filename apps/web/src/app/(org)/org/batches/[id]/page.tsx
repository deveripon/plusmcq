import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { BatchDetail } from "@/features/org/batch-views";

type Props = PageProps<"/org/batches/[id]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id } = await props.params;
  const b = await api.org.batch(id);
  return { title: b?.name };
}

export default async function BatchPage(props: Props) {
  const { id } = await props.params;
  const [c, batch, assignments] = await Promise.all([getCopy(orgCopy), api.org.batch(id), api.org.assignments(id)]);
  if (!batch) notFound();
  return (
    <Screen width="wide">
      <PageHeader title={batch.name} subtitle={`${batch.schedule} · ${c.joinCode} ${batch.joinCode}`} back="/org/batches" backLabel={c.batchesTitle} />
      <BatchDetail batch={batch} assignments={assignments} />
    </Screen>
  );
}
