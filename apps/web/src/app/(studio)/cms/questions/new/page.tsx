import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { studioCopy } from "@/features/studio/copy";
import { QuestionEditor } from "@/features/studio/question-editor";
import { loadSyllabus } from "@/features/studio/load";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(studioCopy)).newQuestion };
}

export default async function NewQuestionPage() {
  const [c, tree, bank] = await Promise.all([getCopy(studioCopy), loadSyllabus(), api.questions.search({})]);
  return (
    <Screen width="wide">
      <PageHeader title={c.newQuestion} subtitle={c.editorSub} back="/cms/questions" backLabel={c.questions} />
      <QuestionEditor subjects={tree.subjects} chapters={tree.chapters} topics={tree.topics} bank={bank.map((q) => ({ id: q.id, stem: q.stem }))} />
    </Screen>
  );
}
