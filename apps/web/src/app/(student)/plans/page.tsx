import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { commerceCopy } from "@/features/commerce/copy";
import { PlansView } from "@/features/commerce/plans-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(commerceCopy)).plansTitle };
}

export default async function PlansPage() {
  const [c, prices] = await Promise.all([getCopy(commerceCopy), api.commerce.prices()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.plansTitle} subtitle={c.plansSub} />
      <PlansView prices={prices.filter((p) => p.plan === "plus")} family={prices.find((p) => p.plan === "family")!} />
    </Screen>
  );
}
