import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { accountCopy } from "@/features/me/account-copy";
import { BillingView } from "@/features/me/billing-view";
import { SUBSCRIPTION } from "@/data/billing";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(accountCopy)).billingTitle };
}

export default async function BillingPage() {
  const [c, payments] = await Promise.all([getCopy(accountCopy), api.commerce.payments()]);
  return (
    <Screen width="narrow">
      <PageHeader title={c.billingTitle} back="/me" backLabel={c.me} />
      <BillingView payments={payments} paidBy={SUBSCRIPTION.paidBy} />
    </Screen>
  );
}
