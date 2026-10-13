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
  const withQuestions = (await Promise.all(subjects.map(async (s) => ((await api.questions.count({ subjectId: s.id, verified: true })) > 4 ? s : null)))).filter(Boolean) as typeof subjects;
  return (
    <Screen width="narrow">
      <PageHeader title={c.builderTitle} subtitle={c.builderSub} back="/exams" backLabel={c.hubTitle} />
      <ExamBuilder subjects={withQuestions} />
    </Screen>
  );
}
