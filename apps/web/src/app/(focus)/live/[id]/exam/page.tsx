import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBi } from "@/i18n/get-copy";
import { api } from "@/services";
import { ExamPlayer } from "@/features/exam/exam-player";
import { inVersion } from "@/features/exam/resolve";

type Props = PageProps<"/live/[id]/exam">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id } = await props.params;
  const [exam, bi] = await Promise.all([api.exams.live(id), getBi()]);
  return { title: exam ? bi(exam.title) : undefined };
}

export default async function LiveExamRunPage(props: Props) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const exam = await api.exams.live(id);
  if (!exam) notFound();
  const [raw, me] = await Promise.all([api.questions.byIds(exam.questionIds), api.account.me()]);
  const questions = await inVersion(raw, me.version);
  const stemSets = await api.questions.stemSets(Array.from(new Set(questions.map((q) => q.stemSetId).filter(Boolean))) as string[]);
  const at = Number(sp.at);
  const startsAt = Number.isFinite(at) && at > 0 ? new Date(at).toISOString() : exam.startsAt;
  return <ExamPlayer exam={exam} questions={questions} stemSets={stemSets} mode="live" startsAt={startsAt} resultHref={`/live/${id}/result`} closeHref={`/live/${id}`} studentId={me.id} />;
}
