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
  const [c, concepts, me] = await Promise.all([getCopy(reviewCopy), api.catalog.concepts(), api.account.me()]);
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  // The deck is the student's own subjects; the phone orders it by what is due.
  const deck = concepts.filter((x) => subjects.some((s) => x.topicId.startsWith(`${s.id}-ch`)));
  return (
    <Screen width="narrow">
      <PageHeader title={c.flashcards} subtitle={c.flashcardsSub} back="/review" backLabel={c.title} />
      <Flashcards cards={deck} />
    </Screen>
  );
}
