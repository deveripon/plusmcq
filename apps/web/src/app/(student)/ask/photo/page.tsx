import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { photoCopy } from "@/features/photo/copy";
import { PhotoDoubt } from "@/features/photo/photo-doubt";
import { PHOTO_DEMO } from "@/data/tutor";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(photoCopy)).title };
}

export default async function PhotoDoubtPage() {
  const [c, match] = await Promise.all([getCopy(photoCopy), api.questions.get(PHOTO_DEMO.matchedQuestionId)]);
  if (!match) notFound();
  const [stemSet] = match.stemSetId ? await api.questions.stemSets([match.stemSetId]) : [];
  return (
    <Screen width="narrow">
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <PhotoDoubt match={match} stemSet={stemSet} />
    </Screen>
  );
}
