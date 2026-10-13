import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { planCopy } from "@/features/plan/copy";
import { PlanView } from "@/features/plan/plan-view";
import { EXAM_TARGETS, STUDY_PLAN } from "@/data/progress";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(planCopy)).title };
}

export default async function PlanPage() {
  const [c, me] = await Promise.all([getCopy(planCopy), api.account.me()]);
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  const chapters = (await Promise.all(subjects.map((s) => api.catalog.chapters(s.id)))).flat();
  return (
    <Screen width="wide">
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <PlanView targets={EXAM_TARGETS} weeks={STUDY_PLAN.weeks} chapters={chapters} subjects={subjects} scores={STUDY_PLAN.scoreTrend} targetScore={STUDY_PLAN.targetScore} predictedGpa={STUDY_PLAN.predictedGpa} goalGpa={STUDY_PLAN.targetGpa} />
    </Screen>
  );
}
