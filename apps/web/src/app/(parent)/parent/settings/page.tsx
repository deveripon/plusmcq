import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { parentCopy } from "@/features/parent/copy";
import { ParentSettings } from "@/features/parent/parent-views";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(parentCopy)).settingsTitle };
}

export default async function ParentSettingsPage() {
  const [c, guardian, kids] = await Promise.all([getCopy(parentCopy), api.account.guardian(), api.account.children()]);
  return (
    <Screen width="narrow">
      <PageHeader title={c.settingsTitle} subtitle={c.settingsSub} />
      <ParentSettings guardian={guardian} kids={kids} />
    </Screen>
  );
}
