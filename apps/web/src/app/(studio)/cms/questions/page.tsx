import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { studioCopy } from "@/features/studio/copy";
import { QuestionsTable } from "@/features/studio/questions-table";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(studioCopy)).questions };
}

export default async function QuestionsPage() {
  const [c, questions] = await Promise.all([getCopy(studioCopy), api.questions.search({})]);
  return (
    <Screen width="wide">
      <PageHeader title={c.questions} subtitle={c.questionsSub} />
      <QuestionsTable questions={questions} />
    </Screen>
  );
}
