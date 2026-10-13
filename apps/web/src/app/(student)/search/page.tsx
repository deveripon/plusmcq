import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { searchCopy } from "@/features/search/copy";
import { SearchView } from "@/features/search/search-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(searchCopy)).title };
}

export default async function SearchPage() {
  const [c, me] = await Promise.all([getCopy(searchCopy), api.account.me()]);
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  return (
    <Screen>
      <PageHeader title={c.title} />
      <SearchView subjects={subjects} version={me.version} />
    </Screen>
  );
}
