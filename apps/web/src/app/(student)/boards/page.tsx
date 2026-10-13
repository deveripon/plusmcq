import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { ForwardLink } from "@/components/shared/nav-link";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { archiveCopy } from "@/features/archive/copy";
import { examCopy } from "@/features/exam/copy";
import { BoardsView, type RepeatRow } from "@/features/archive/boards-view";
import { BOARDS, BOARD_YEARS, REPEAT_ANALYSIS } from "@/data/exams";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(archiveCopy)).boardsTitle };
}

export default async function BoardsPage() {
  const [c, ec, me] = await Promise.all([getCopy(archiveCopy), getCopy(examCopy), api.account.me()]);
  if (me.classLevel < 9) {
    return (
      <Screen>
        <PageHeader title={c.boardsTitle} back="/exams" backLabel={ec.hubTitle} />
        <EmptyState
          art="scroll"
          title={c.notYet}
          body={c.notYetBody}
          action={
            <Button asChild size="xl">
              <ForwardLink href="/exams">{c.modelTests}</ForwardLink>
            </Button>
          }
        />
      </Screen>
    );
  }
  const subjects = await api.catalog.subjectsFor(me.classLevel, me.group);
  // ARC-04: how often each topic appeared, counted from the board-tagged questions per subject.
  const repeat: Record<string, RepeatRow[]> = {};
  for (const s of subjects) {
    const tagged = (await api.questions.search({ subjectId: s.id, verified: true, version: "bn" })).filter((q) => q.board);
    const byTopic = new Map<string, { times: number; boards: Set<string>; lastYear: number }>();
    for (const q of tagged) {
      const t = byTopic.get(q.topicId) ?? { times: 0, boards: new Set(), lastYear: 0 };
      t.times += 1;
      t.boards.add(q.board!.board);
      t.lastYear = Math.max(t.lastYear, q.board!.year);
      byTopic.set(q.topicId, t);
    }
    repeat[s.id] = [...byTopic].map(([topicId, t]) => ({ topicId, times: t.times, boards: t.boards.size, lastYear: t.lastYear })).sort((a, b) => b.times - a.times).slice(0, 8);
  }
  // The physics list is the content team's ten-year count, richer than the tagged sample.
  if (repeat["c910-physics"]) repeat["c910-physics"] = REPEAT_ANALYSIS;
  const listed = subjects.filter((s) => s.mcqMarks > 0);
  return (
    <Screen width="wide">
      <PageHeader title={c.boardsTitle} subtitle={c.boardsSub} back="/exams" backLabel={ec.hubTitle} />
      <BoardsView boards={BOARDS} years={BOARD_YEARS} subjects={listed.length ? listed : subjects} repeat={repeat} hsc={me.classLevel >= 11} />
    </Screen>
  );
}
