import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { inVersion } from "@/features/exam/resolve";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { liveCopy } from "@/features/live/copy";
import { examCopy } from "@/features/exam/copy";
import { LiveResult } from "@/features/live/live-result";

type Props = PageProps<"/live/[id]/result">;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(examCopy)).resultTitle };
}

export default async function LiveResultPage(props: Props) {
  const { id } = await props.params;
  const exam = await api.exams.live(id);
  if (!exam) notFound();
  const [c, ec, raw, merit, saved, me] = await Promise.all([getCopy(liveCopy), getCopy(examCopy), api.questions.byIds(exam.questionIds), api.exams.merit(id), api.exams.result(id), api.account.me()]);
  const questions = await inVersion(raw, me.version);
  return (
    <Screen>
      <PageHeader title={ec.resultTitle} back="/live" backLabel={c.title} />
      <LiveResult exam={exam} questions={questions} saved={saved?.result} merit={merit} published={exam.status === "published"} />
    </Screen>
  );
}
