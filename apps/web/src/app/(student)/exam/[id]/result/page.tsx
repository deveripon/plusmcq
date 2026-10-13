import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { examCopy } from "@/features/exam/copy";
import { resolveExam } from "@/features/exam/resolve";
import { ResultView } from "@/features/exam/result-view";

type Props = PageProps<"/exam/[id]/result">;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(examCopy)).resultTitle };
}

export default async function ExamResultPage(props: Props) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const [c, data, saved] = await Promise.all([getCopy(examCopy), resolveExam(id, sp), api.exams.result(id)]);
  if (!data) notFound();
  const query = new URLSearchParams(Object.entries(sp).filter(([, v]) => typeof v === "string") as [string, string][]).toString();
  return (
    <Screen>
      <PageHeader title={c.resultTitle} back="/exams" backLabel={c.hubTitle} />
      <ResultView exam={data.exam} questions={data.questions} mode="exam" saved={saved?.result} retakeHref={`/exam/${id}${query ? `?${query}` : ""}`} />
    </Screen>
  );
}
