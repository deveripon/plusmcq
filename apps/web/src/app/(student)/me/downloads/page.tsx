import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { accountCopy } from "@/features/me/account-copy";
import { DownloadsView } from "@/features/me/downloads-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(accountCopy)).downloadsTitle };
}

export default async function DownloadsPage() {
  const [c, me] = await Promise.all([getCopy(accountCopy), api.account.me()]);
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  const chapters = (await Promise.all(subjects.map((s) => api.catalog.chapters(s.id)))).flat();
  return (
    <Screen width="narrow">
      <PageHeader title={c.downloadsTitle} subtitle={c.downloadsSub} back="/me" backLabel={c.me} />
      <DownloadsView chapters={chapters} subjects={subjects} />
    </Screen>
  );
}
