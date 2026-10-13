import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { orgCopy } from "@/features/org/copy";
import { BatchList } from "@/features/org/batch-views";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).batchesTitle };
}

export default async function BatchesPage() {
  const [c, batches, teachers] = await Promise.all([getCopy(orgCopy), api.org.batches(), api.org.teachers()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.batchesTitle} subtitle={c.batchesSub} actions={<Button size="lg" className="h-10 rounded-xl"><Plus />{c.newBatch}</Button>} />
      <BatchList batches={batches} teachers={teachers} />
    </Screen>
  );
}
