import type { Metadata } from "next";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { reviewCopy } from "@/features/review/copy";
import { ReviewHub } from "@/features/review/review-hub";
import { EXAM_TARGETS } from "@/data/progress";
import { getBi, getCopy } from "@/i18n/get-copy";
import { GOAL_LABEL } from "@/lib/labels";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(reviewCopy)).today };
}

export default async function TodayReviewPage() {
  const [c, bi, me, session] = await Promise.all([getCopy(reviewCopy), getBi(), api.account.me(), api.account.session()]);
  // The nearest exam: the one the student gave, or the demo student's annual exam.
  const exam = session.fresh ? (me.examDate ? { date: me.examDate, label: GOAL_LABEL[me.goal] } : undefined) : EXAM_TARGETS[0];
  return (
    <Screen>
      <PageHeader title={c.today} subtitle={c.howBody} back="/review" backLabel={c.title} />
      <ReviewHub examDate={exam?.date} examLabel={exam ? bi(exam.label) : undefined} />
    </Screen>
  );
}
