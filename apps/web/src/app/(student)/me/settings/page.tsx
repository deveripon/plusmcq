import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { settingsCopy } from "@/features/me/settings-copy";
import { SettingsView } from "@/features/me/settings-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(settingsCopy)).title };
}

export default async function SettingsPage() {
  const c = await getCopy(settingsCopy);
  return (
    <Screen width="narrow">
      <PageHeader title={c.title} back="/me" backLabel={c.me} />
      <SettingsView />
    </Screen>
  );
}
