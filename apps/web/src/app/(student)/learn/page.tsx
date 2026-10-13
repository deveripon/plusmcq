import type { Metadata } from "next";
import { Search } from "lucide-react";
import { api } from "@/services";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { classLabel, GROUP_LABEL } from "@/lib/labels";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { ForwardLink } from "@/components/shared/nav-link";
import { learnCopy } from "@/features/learn/copy";
import { LearnView } from "@/features/learn/learn-view";
import { TYPE_ACCURACY } from "@/data/progress";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(learnCopy)).title };
}

export default async function LearnPage() {
  const [c, bi, me] = await Promise.all([getCopy(learnCopy), getBi(), api.account.me()]);
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  const progress = await api.progress.subjectProgress(subjects.map((s) => s.id));
  return (
    <Screen width="wide">
      <PageHeader
        title={c.title}
        subtitle={`${bi(classLabel(me.classLevel))} · ${fill(c.subjectsNote, { group: bi(GROUP_LABEL[me.group]) })}`}
        actions={
          <ForwardLink href="/search" className="grid size-11 place-items-center rounded-xl bg-muted hover:bg-accent" aria-label={c.search}>
            <Search className="size-5" />
          </ForwardLink>
        }
      />
      <LearnView subjects={subjects} progress={Object.fromEntries(progress.map((p) => [p.subjectId, p]))} typeAccuracy={TYPE_ACCURACY} />
    </Screen>
  );
}
