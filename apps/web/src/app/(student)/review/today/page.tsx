import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { reviewCopy } from "@/features/review/copy";
import { ReviewHub } from "@/features/review/review-hub";
import { REVIEW_UPCOMING, STUDY_PLAN } from "@/data/progress";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(reviewCopy)).today };
}

export default async function TodayReviewPage() {
  const [c, due] = await Promise.all([getCopy(reviewCopy), api.progress.reviewDue()]);
  return (
    <Screen>
      <PageHeader title={c.today} subtitle={c.howBody} back="/review" backLabel={c.title} />
      <ReviewHub dueCount={due.length} upcoming={REVIEW_UPCOMING} examDate={STUDY_PLAN.examDate} />
    </Screen>
  );
}
