import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBi } from "@/i18n/get-copy";
import { api } from "@/services";
import { inVersion, resolveExam } from "@/features/exam/resolve";
import { ExamPlayer } from "@/features/exam/exam-player";

type Props = PageProps<"/exam/[id]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id } = await props.params;
  const data = await resolveExam(id, await props.searchParams);
  const bi = await getBi();
  return { title: data ? bi(data.exam.title) : undefined };
}

export default async function ExamPage(props: Props) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const data = await resolveExam(id, sp);
  if (!data) notFound();
  const me = await api.account.me();
  const questions = data.exam.kind === "custom" ? data.questions : await inVersion(data.questions, me.version);
  const query = new URLSearchParams(Object.entries(sp).filter(([, v]) => typeof v === "string") as [string, string][]).toString();
  return <ExamPlayer exam={data.exam} questions={questions} stemSets={data.stemSets} mode="exam" resultHref={`/exam/${id}/result${query ? `?${query}` : ""}`} closeHref="/exams" studentId={me.id} />;
}
