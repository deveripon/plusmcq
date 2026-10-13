import type { Metadata } from "next";
import type { PlanId } from "@plusmcq/contracts";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { commerceCopy } from "@/features/commerce/copy";
import { CheckoutView } from "@/features/commerce/checkout-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(commerceCopy)).checkoutTitle };
}

export default async function CheckoutPage(props: PageProps<"/checkout">) {
  const sp = await props.searchParams;
  const [c, prices] = await Promise.all([getCopy(commerceCopy), api.commerce.prices()]);
  const plan: PlanId = sp.plan === "family" ? "family" : "plus";
  const months = Number(sp.months) || 6;
  const price = prices.find((p) => p.plan === plan && p.months === months) ?? prices.find((p) => p.plan === "plus" && p.months === 6)!;
  return (
    <Screen>
      <PageHeader title={c.checkoutTitle} back="/plans" backLabel={c.plansTitle} />
      <CheckoutView price={price} plan={price.plan} />
    </Screen>
  );
}
