import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { reviewCopy } from "@/features/review/copy";
import { Flashcards } from "@/features/review/flashcards";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(reviewCopy)).flashcards };
}

export default async function FlashcardsPage() {
  const [c, concepts] = await Promise.all([getCopy(reviewCopy), api.catalog.concepts()]);
  const deck = concepts.filter((x) => x.topicId.startsWith("c910-")).slice(0, 14);
  return (
    <Screen width="narrow">
      <PageHeader title={c.flashcards} subtitle={c.flashcardsSub} back="/review" backLabel={c.title} />
      <Flashcards cards={deck} />
    </Screen>
  );
}
