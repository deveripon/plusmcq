import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Timer, BookOpenCheck } from "lucide-react";
import type { Board } from "@plusmcq/contracts";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { MathText } from "@/components/shared/math-text";
import { archiveCopy } from "@/features/archive/copy";
import { boardById } from "@/data/exams";
import { subjectById } from "@/data/subjects";

type Props = PageProps<"/boards/[board]/[year]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { board, year } = await props.params;
  const [c, bi, fmt] = await Promise.all([getCopy(archiveCopy), getBi(), getFormat()]);
  const b = boardById.get(board as Board);
  return { title: b ? fill(c.paperTitle, { board: bi(b.name), year: fmt.num(Number(year), { useGrouping: false }) }) : undefined };
}

/** ARC-03: a full board paper, as a timed test or as practice. */
export default async function BoardPaperPage(props: Props) {
  const { board, year } = await props.params;
  const sp = await props.searchParams;
  const b = boardById.get(board as Board);
  if (!b || !/^\d{4}$/.test(year)) notFound();
  const subjectId = typeof sp.s === "string" && subjectById.has(sp.s) ? sp.s : "c910-physics";
  const [c, bi, fmt] = await Promise.all([getCopy(archiveCopy), getBi(), getFormat()]);
  const exam = await api.exams.boardPaper(board as Board, Number(year), subjectId);
  const questions = await api.questions.byIds(exam.questionIds);
  const subject = subjectById.get(subjectId)!;
  return (
    <Screen>
      <PageHeader title={fill(c.paperTitle, { board: bi(b.name), year: fmt.num(Number(year), { useGrouping: false }) })} subtitle={fill(c.paperSub, { subject: bi(subject.name) })} back="/boards" backLabel={c.boardsTitle} />
      <ListGroup>
        <ListRow href={`/exam/${exam.id}`} leading={<IconTile className="bg-brand-soft text-brand-ink"><Timer /></IconTile>} title={c.sitTest} subtitle={fill(c.sitTestSub, { n: fmt.num(exam.minutes) })} />
        <ListRow href={`/practice/board/${subjectId}?board=${board}&year=${year}`} leading={<IconTile className="bg-lagoon-soft text-lagoon-ink"><BookOpenCheck /></IconTile>} title={c.practiseThis} subtitle={c.practisePaperSub} />
      </ListGroup>
      <Section title={c.preview} description={fill(c.questions, { n: fmt.num(questions.length) })}>
        <ol className="space-y-3 rounded-3xl bg-paper p-5 font-paper ring-1 ring-paper-line">
          {questions.map((q, i) => (
            <li key={q.id} className="flex gap-2.5 text-[15.5px] leading-relaxed">
              <span className="num shrink-0 font-sans text-muted-foreground">{fmt.num(i + 1)}.</span>
              <MathText text={q.stem} />
            </li>
          ))}
        </ol>
      </Section>
    </Screen>
  );
}
