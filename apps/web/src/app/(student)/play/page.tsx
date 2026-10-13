import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { playCopy } from "@/features/play/copy";
import { PlayHub } from "@/features/play/play-hub";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(playCopy)).title };
}

export default async function PlayPage() {
  const [c, modes, me] = await Promise.all([getCopy(playCopy), api.game.modes(), api.account.me()]);
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  const all = await api.questions.search({ verified: true, version: me.version });
  const withQuestions = new Set(all.map((q) => q.chapterId));
  const chapters = (await Promise.all(subjects.map((s) => api.catalog.chapters(s.id)))).flat().filter((ch) => withQuestions.has(ch.id));
  return (
    <Screen width="wide">
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <PlayHub modes={modes} chapters={chapters} subjects={subjects} />
    </Screen>
  );
}
