import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { AssignForm } from "@/features/org/batch-views";

type Props = PageProps<"/org/batches/[id]/assign">;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).assignTitle };
}

export default async function AssignPage(props: Props) {
  const { id } = await props.params;
  const [c, batch] = await Promise.all([getCopy(orgCopy), api.org.batch(id)]);
  if (!batch) notFound();
  const subjects = (await Promise.all(batch.subjectIds.map((s) => api.catalog.subject(s)))).filter(Boolean) as NonNullable<Awaited<ReturnType<typeof api.catalog.subject>>>[];
  const chapters = (await Promise.all(batch.subjectIds.map((s) => api.catalog.chapters(s)))).flat();
  return (
    <Screen width="narrow">
      <PageHeader title={c.assignTitle} subtitle={`${batch.name} · ${c.assignSub}`} back={`/org/batches/${id}`} backLabel={batch.name} />
      <AssignForm batch={batch} chapters={chapters} subjects={subjects} />
    </Screen>
  );
}
