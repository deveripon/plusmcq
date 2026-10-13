import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { PaperView } from "@/features/org/paper-view";

type Props = PageProps<"/org/papers/[id]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id } = await props.params;
  const p = await api.org.paper(id);
  return { title: p?.title };
}

export default async function PaperPage(props: Props) {
  const { id } = await props.params;
  const [c, paper, org] = await Promise.all([getCopy(orgCopy), api.org.paper(id), api.org.org()]);
  if (!paper) notFound();
  const questions = await api.questions.byIds(paper.questionIds);
  return (
    <Screen width="wide">
      <div data-no-print>
        <PageHeader title={paper.title} back="/org/papers" backLabel={c.papersTitle} />
      </div>
      <PaperView paper={paper} questions={questions} org={org} />
    </Screen>
  );
}
