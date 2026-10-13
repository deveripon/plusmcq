import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { PeopleView } from "@/features/org/people-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).people };
}

export default async function PeoplePage() {
  const [c, teachers, batches] = await Promise.all([getCopy(orgCopy), api.org.teachers(), api.org.batches()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.people} subtitle={c.peopleSub} />
      <PeopleView teachers={teachers} batches={batches} />
    </Screen>
  );
}
