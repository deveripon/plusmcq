import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { AnalyticsView } from "@/features/org/analytics-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).analyticsTitle };
}

export default async function OrgAnalyticsPage() {
  const [c, batches, students] = await Promise.all([getCopy(orgCopy), api.org.batches(), api.org.students()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.analyticsTitle} subtitle={c.analyticsSub} />
      <AnalyticsView batches={batches} students={students} />
    </Screen>
  );
}
