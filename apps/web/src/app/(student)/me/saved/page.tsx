import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { searchCopy } from "@/features/search/copy";
import { SavedList } from "@/features/search/saved-list";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(searchCopy)).saved };
}

export default async function SavedPage() {
  const c = await getCopy(searchCopy);
  const questions = await api.questions.search({});
  return (
    <Screen>
      <PageHeader title={c.saved} subtitle={c.savedSub} back="/me" backLabel={c.me} />
      <SavedList questions={questions} />
    </Screen>
  );
}
