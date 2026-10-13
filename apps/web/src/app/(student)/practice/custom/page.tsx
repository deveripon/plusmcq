import type { Metadata } from "next";
import { api } from "@/services";
import { getCopy } from "@/i18n/get-copy";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { builderCopy } from "@/features/practice/builder-copy";
import { learnCopy } from "@/features/learn/copy";
import { CustomBuilder } from "@/features/practice/custom-builder";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(builderCopy)).title };
}

export default async function CustomSetPage() {
  const c = await getCopy(builderCopy);
  const lc = await getCopy(learnCopy);
  const me = await api.account.me();
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  const chapters = (await Promise.all(subjects.map((s) => api.catalog.chapters(s.id)))).flat();
  const questions = await api.questions.search({ verified: true });
  const pool = questions.map(({ subjectId, chapterId, tag, difficulty, board, version }) => ({ subjectId, chapterId, tag, difficulty, board, version }));
  return (
    <Screen>
      <PageHeader title={c.title} subtitle={c.subtitle} back="/learn" backLabel={lc.title} />
      <CustomBuilder subjects={subjects.filter((s) => chapters.some((ch) => ch.subjectId === s.id))} chapters={chapters} pool={pool} />
    </Screen>
  );
}
