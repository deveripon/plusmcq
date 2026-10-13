import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { reviewCopy } from "@/features/review/copy";
import { MistakeBook } from "@/features/review/mistake-book";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(reviewCopy)).mistakes };
}

export default async function MistakesPage() {
  const c = await getCopy(reviewCopy);
  return (
    <Screen>
      <PageHeader title={c.mistakes} back="/review" backLabel={c.title} />
      <MistakeBook />
    </Screen>
  );
}
