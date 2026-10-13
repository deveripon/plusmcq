import type { Metadata } from "next";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { Button } from "@/components/ui/button";
import { archiveCopy } from "@/features/archive/copy";
import { examCopy } from "@/features/exam/copy";
import { BoardPicker } from "@/features/archive/board-picker";
import { BOARDS, BOARD_YEARS, REPEAT_ANALYSIS } from "@/data/exams";
import { topicById, chapterById } from "@/data/syllabus";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(archiveCopy)).boardsTitle };
}

export default async function BoardsPage() {
  const [c, ec, bi, fmt, me] = await Promise.all([getCopy(archiveCopy), getCopy(examCopy), getBi(), getFormat(), api.account.me()]);
  const subjects = (await api.catalog.subjectsFor(me.classLevel, me.group)).filter((s) => ["c910-physics", "c910-chemistry", "c910-biology", "c910-math", "c910-higher-math", "c910-ict"].includes(s.id));
  const max = Math.max(...REPEAT_ANALYSIS.map((r) => r.times));
  return (
    <Screen width="wide">
      <PageHeader title={c.boardsTitle} subtitle={c.boardsSub} back="/exams" backLabel={ec.hubTitle} />
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <Section title={c.pickBoard} className="min-w-0">
          <BoardPicker boards={BOARDS} years={BOARD_YEARS} subjects={subjects} />
        </Section>
        <Section title={c.repeat} description={c.repeatSub}>
          <ol className="space-y-3">
            {REPEAT_ANALYSIS.map((r, i) => {
              const t = topicById.get(r.topicId);
              const ch = t ? chapterById.get(t.chapterId) : undefined;
              return (
                <li key={r.topicId}>
                  <div className="flex items-baseline gap-2">
                    <span className="num w-5 shrink-0 text-sm text-muted-foreground">{fmt.num(i + 1)}</span>
                    <span className="min-w-0 flex-1 truncate text-[14.5px] font-medium">{bi(t?.name)}</span>
                    <span className="num shrink-0 text-[13px] font-semibold text-primary">{fill(c.times, { n: fmt.num(r.times) })}</span>
                  </div>
                  <div className="mt-1 ml-7 flex items-center gap-2">
                    <span className="h-1.5 rounded-full bg-primary/70" style={{ width: `${(r.times / max) * 100}%` }} />
                  </div>
                  <p className="num mt-0.5 ml-7 text-[12px] text-muted-foreground">
                    {ch && `${bi(ch.name)} · `}
                    {fill(c.boardsCount, { n: fmt.num(r.boards), y: fmt.num(r.lastYear, { useGrouping: false }) })}
                  </p>
                </li>
              );
            })}
          </ol>
          <Button asChild size="xl" variant="soft" className="mt-5 w-full">
            <ForwardLink href="/practice/board">{c.practiseBoard}</ForwardLink>
          </Button>
        </Section>
      </div>
    </Screen>
  );
}
