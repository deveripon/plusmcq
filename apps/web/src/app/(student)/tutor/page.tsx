import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { tutorCopy } from "@/features/tutor/copy";
import { TutorChat } from "@/features/tutor/tutor-chat";
import { TUTOR_SEED } from "@/data/tutor";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(tutorCopy)).title };
}

export default async function TutorPage() {
  const c = await getCopy(tutorCopy);
  return (
    <Screen className="flex h-[calc(100dvh-3.5rem-var(--safe-top)-var(--tabbar-h)-var(--safe-bottom))] flex-col lg:h-[calc(100dvh-4rem)]">
      <PageHeader title={c.title} subtitle={c.subtitle} className="pb-3" />
      <TutorChat initial={TUTOR_SEED} className="min-h-0 flex-1 pb-3" />
    </Screen>
  );
}
