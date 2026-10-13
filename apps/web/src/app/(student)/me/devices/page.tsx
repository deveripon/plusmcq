import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { accountCopy } from "@/features/me/account-copy";
import { DevicesView } from "@/features/me/devices-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(accountCopy)).devicesTitle };
}

export default async function DevicesPage() {
  const [c, devices] = await Promise.all([getCopy(accountCopy), api.account.devices()]);
  return (
    <Screen width="narrow">
      <PageHeader title={c.devicesTitle} subtitle={c.devicesSub} back="/me" backLabel={c.me} />
      <DevicesView devices={devices} />
    </Screen>
  );
}
