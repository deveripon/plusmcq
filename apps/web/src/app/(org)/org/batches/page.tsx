import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { BatchList, NewBatchButton } from "@/features/org/batch-views";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).batchesTitle };
}

export default async function BatchesPage() {
  const [c, batches, teachers, session] = await Promise.all([getCopy(orgCopy), api.org.batches(), api.org.teachers(), api.account.session()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.batchesTitle} subtitle={c.batchesSub} actions={<NewBatchButton demo={!session.fresh} />} />
      <BatchList batches={batches} teachers={teachers} />
    </Screen>
  );
}
