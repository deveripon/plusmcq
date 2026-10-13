import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { studioCopy } from "@/features/studio/copy";
import { ReviewQueue } from "@/features/studio/review-queue";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(studioCopy)).reviewTitle };
}

export default async function ReviewPage() {
  const [c, queue, staff, corrections] = await Promise.all([getCopy(studioCopy), api.studio.reviewQueue(), api.studio.staff(), api.studio.corrections()]);
  const questions = await api.questions.byIds([...queue.map((r) => r.questionId), ...corrections.map((x) => x.questionId)]);
  const byId = new Map(questions.map((q) => [q.id, q]));
  const items = queue.flatMap((r) => {
    const question = byId.get(r.questionId);
    return question ? [{ ...r, question }] : [];
  });
  return (
    <Screen width="wide">
      <PageHeader title={c.reviewTitle} subtitle={c.reviewSub} />
      <ReviewQueue items={items} staff={staff} corrections={corrections.map((x) => ({ ...x, question: byId.get(x.questionId) }))} />
    </Screen>
  );
}
