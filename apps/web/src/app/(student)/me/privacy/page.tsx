import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { accountCopy } from "@/features/me/account-copy";
import { PrivacyView } from "@/features/me/privacy-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(accountCopy)).privacyTitle };
}

export default async function PrivacyPage() {
  const c = await getCopy(accountCopy);
  return (
    <Screen width="narrow">
      <PageHeader title={c.privacyTitle} subtitle={c.privacySub} back="/me" backLabel={c.me} />
      <PrivacyView />
    </Screen>
  );
}
