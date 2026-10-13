import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { GOAL_LABEL } from "@/lib/labels";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { planCopy } from "@/features/plan/copy";
import { PlanView } from "@/features/plan/plan-view";
import { EXAM_TARGETS, STUDY_PLAN } from "@/data/progress";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(planCopy)).title };
}

export default async function PlanPage() {
  const [c, me, session] = await Promise.all([getCopy(planCopy), api.account.me(), api.account.session()]);
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  const chapters = (await Promise.all(subjects.map((s) => api.catalog.chapters(s.id)))).flat();
  // A new account counts down to the exam date it gave at sign-up; the demo student has her school calendar too.
  const targets = session.fresh ? (me.examDate ? [{ id: "goal", label: GOAL_LABEL[me.goal], date: me.examDate }] : []) : EXAM_TARGETS;
  return (
    <Screen width="wide">
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <PlanView
        targets={targets}
        chapters={chapters}
        subjects={subjects}
        scores={session.fresh ? [] : STUDY_PLAN.scoreTrend}
        targetScore={STUDY_PLAN.targetScore}
        predictedGpa={session.fresh ? null : STUDY_PLAN.predictedGpa}
        goalGpa={STUDY_PLAN.targetGpa}
      />
    </Screen>
  );
}
