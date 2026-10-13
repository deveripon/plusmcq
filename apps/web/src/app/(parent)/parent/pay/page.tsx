import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { parentCopy } from "@/features/parent/copy";
import { ParentPay } from "@/features/parent/parent-views";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(parentCopy)).payTitle };
}

export default async function ParentPayPage() {
  const [c, kids, prices] = await Promise.all([getCopy(parentCopy), api.account.children(), api.commerce.prices()]);
  return (
    <Screen width="narrow">
      <PageHeader title={c.payTitle} subtitle={c.paySub} />
      <ParentPay kids={kids} prices={prices.filter((p) => p.plan === "plus")} family={prices.find((p) => p.plan === "family")!} />
    </Screen>
  );
}
