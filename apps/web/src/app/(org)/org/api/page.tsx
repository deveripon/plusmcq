import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { ApiView } from "@/features/org/brand-api-views";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).apiTitle };
}

export default async function ApiPage() {
  const c = await getCopy(orgCopy);
  return (
    <Screen width="wide">
      <PageHeader title={c.apiTitle} subtitle={c.apiSub} />
      <ApiView />
    </Screen>
  );
}
