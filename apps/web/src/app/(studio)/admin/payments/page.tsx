import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { adminCopy } from "@/features/admin/copy";
import { PaymentsView } from "@/features/admin/payments-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(adminCopy)).paymentsTitle };
}

export default async function AdminPaymentsPage() {
  const [c, rows] = await Promise.all([getCopy(adminCopy), api.admin.reconciliation()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.paymentsTitle} subtitle={c.paymentsSub} />
      <PaymentsView rows={rows} />
    </Screen>
  );
}
