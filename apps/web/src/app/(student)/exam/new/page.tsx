import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { examCopy } from "@/features/exam/copy";
import { ExamBuilder } from "@/features/exam/exam-builder";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(examCopy)).builderTitle };
}

export default async function ExamBuilderPage() {
  const [c, me] = await Promise.all([getCopy(examCopy), api.account.me()]);
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  const withQuestions = (await Promise.all(subjects.map(async (s) => ((await api.questions.count({ subjectId: s.id, verified: true, version: me.version })) > 4 ? s : null)))).filter(Boolean) as typeof subjects;
  const chapters = (
    await Promise.all(
      withQuestions.map(async (s) => {
        const list = await api.catalog.chapters(s.id);
        return Promise.all(list.map(async (ch) => ({ ...ch, count: await api.questions.count({ chapterId: ch.id, verified: true, version: me.version }) })));
      }),
    )
  )
    .flat()
    .filter((ch) => ch.count > 0);
  return (
    <Screen width="narrow">
      <PageHeader title={c.builderTitle} subtitle={c.builderSub} back="/exams" backLabel={c.hubTitle} />
      <ExamBuilder subjects={withQuestions} chapters={chapters} />
    </Screen>
  );
}
