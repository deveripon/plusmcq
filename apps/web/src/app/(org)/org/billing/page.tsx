import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { OrgBillingView } from "@/features/org/billing-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).billingTitle };
}

export default async function OrgBillingPage() {
  const [c, org, invoices] = await Promise.all([getCopy(orgCopy), api.org.org(), api.org.invoices()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.billingTitle} subtitle={c.billingSub} />
      <OrgBillingView org={org} invoices={invoices} />
    </Screen>
  );
}
