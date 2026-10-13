import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { Pill } from "@/components/shared/pill";
import { studioCopy } from "@/features/studio/copy";
import { QuestionEditor } from "@/features/studio/question-editor";
import { loadSyllabus } from "@/features/studio/load";

type Props = PageProps<"/cms/questions/[id]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id } = await props.params;
  return { title: `${(await getCopy(studioCopy)).editorTitle} · ${id}` };
}

export default async function EditQuestionPage(props: Props) {
  const { id } = await props.params;
  const [c, question, tree, bank] = await Promise.all([getCopy(studioCopy), api.questions.get(id), loadSyllabus(), api.questions.search({})]);
  if (!question) notFound();
  const [stemSet] = question.stemSetId ? await api.questions.stemSets([question.stemSetId]) : [];
  return (
    <Screen width="wide">
      <PageHeader
        title={c.editorTitle}
        subtitle={c.editorSub}
        back="/cms/questions"
        backLabel={c.questions}
        actions={
          <Pill tone={question.verified ? "brand" : "neutral"}>
            <span className="font-mono">{question.id} v{question.versionNo}</span>
          </Pill>
        }
      />
      <QuestionEditor initial={question} passage={stemSet?.passage} subjects={tree.subjects} chapters={tree.chapters} topics={tree.topics} bank={bank.map((q) => ({ id: q.id, stem: q.stem }))} />
    </Screen>
  );
}
