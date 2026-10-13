import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { studioCopy } from "@/features/studio/copy";
import { QualityView } from "@/features/studio/quality-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(studioCopy)).qualityTitle };
}

export default async function QualityPage() {
  const [c, stats, coverage] = await Promise.all([getCopy(studioCopy), api.studio.itemStats(), api.studio.coverage()]);
  const questions = await api.questions.byIds(stats.map((s) => s.questionId));
  const byId = new Map(questions.map((q) => [q.id, q]));
  const rows = stats.flatMap((s) => {
    const question = byId.get(s.questionId);
    return question ? [{ ...s, question }] : [];
  });
  return (
    <Screen width="wide">
      <PageHeader title={c.qualityTitle} subtitle={c.qualitySub} />
      <QualityView rows={rows} coverage={coverage} />
    </Screen>
  );
}
