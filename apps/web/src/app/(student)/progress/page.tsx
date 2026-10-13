import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { progressCopy } from "@/features/progress/copy";
import { ProgressView } from "@/features/progress/progress-view";
import { TYPE_ACCURACY } from "@/data/progress";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(progressCopy)).title };
}

export default async function ProgressPage() {
  const [c, me, mastery, weak, strong, activity, session] = await Promise.all([getCopy(progressCopy), api.account.me(), api.progress.mastery(), api.progress.weakTopics(), api.progress.strongTopics(), api.progress.activity(), api.account.session()]);
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  const [subjectStats, chapterLists, chapters] = await Promise.all([
    api.progress.subjectProgress(subjects.map((s) => s.id)),
    Promise.all(subjects.map(async (s) => [s.id, await api.progress.chapterProgress(s.id)] as const)),
    Promise.all(subjects.map((s) => api.catalog.chapters(s.id))).then((x) => x.flat()),
  ]);
  return (
    <Screen width="wide">
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <ProgressView
        fresh={session.fresh}
        data={{
          subjects,
          subjectStats,
          chapterStats: Object.fromEntries(chapterLists),
          chapters,
          weak,
          strong,
          mastery: Object.fromEntries(mastery.map((m) => [m.topicId, m])),
          types: TYPE_ACCURACY,
          activity,
        }}
      />
    </Screen>
  );
}
