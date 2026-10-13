import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { battleCopy, playCopy } from "@/features/play/copy";
import { BattleHub } from "@/features/play/battle-hub";
import { ParentGate } from "@/features/shell/parent-gate";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(battleCopy)).title };
}

export default async function BattlePage() {
  const [c, pc, me] = await Promise.all([getCopy(battleCopy), getCopy(playCopy), api.account.me()]);
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  const qs = await api.questions.search({ verified: true, version: me.version });
  const has = new Set(qs.map((q) => q.chapterId));
  const chapters = (await Promise.all(subjects.map((s) => api.catalog.chapters(s.id)))).flat().filter((ch) => has.has(ch.id));
  return (
    <Screen>
      <PageHeader title={c.title} subtitle={c.subtitle} back="/play" backLabel={pc.title} />
      <ParentGate feature="battles" back="/play">
        <BattleHub subjects={subjects.filter((s) => chapters.some((ch) => ch.subjectId === s.id))} chapters={chapters} />
      </ParentGate>
    </Screen>
  );
}
