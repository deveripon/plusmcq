import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Board } from "@plusmcq/contracts";
import { api } from "@/services";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { optionLabel } from "@/lib/format";
import { MathText } from "@/components/shared/math-text";
import { Button } from "@/components/ui/button";
import { TabLink } from "@/components/shared/nav-link";
import { archiveCopy } from "@/features/archive/copy";
import { siteCopy } from "@/features/site/copy";
import { boardById, BOARDS, BOARD_YEARS } from "@/data/exams";
import { SEO_SUBJECTS } from "@/data/site";

type Props = PageProps<"/ssc/[subject]/[paper]">;

function parse(paper: string) {
  const m = /^([a-z]+)-(\d{4})$/.exec(paper);
  if (!m) return null;
  const board = boardById.get(m[1] as Board);
  return board ? { board, year: Number(m[2]) } : null;
}

export function generateStaticParams() {
  return SEO_SUBJECTS.flatMap((subject) => BOARDS.flatMap((b) => BOARD_YEARS.slice(0, 2).map((y) => ({ subject, paper: `${b.id}-${y}` }))));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { subject, paper } = await props.params;
  const p = parse(paper);
  const s = await api.catalog.subject(subject, 10);
  if (!p || !s) return {};
  const [bi, c] = await Promise.all([getBi(), getCopy(archiveCopy)]);
  const title = `${bi(s.name)} — ${fill(c.paperTitle, { board: bi(p.board.name), year: String(p.year) })} MCQ`;
  return { title, description: `${title}: ${bi({ bn: "উত্তর ও ব্যাখ্যাসহ সব প্রশ্ন", en: "every question with answer and explanation" })}`, alternates: { canonical: `/ssc/${subject}/${paper}` } };
}

/** SEO-01: one public page per board paper, readable without an account. */
export default async function SeoPaperPage(props: Props) {
  const { subject: slug, paper } = await props.params;
  const p = parse(paper);
  const subject = await api.catalog.subject(slug, 10);
  if (!p || !subject) notFound();
  const [c, sc, bi, fmt] = await Promise.all([getCopy(archiveCopy), getCopy(siteCopy), getBi(), getFormat()]);
  const exam = await api.exams.boardPaper(p.board.id, p.year, subject.id);
  const questions = await api.questions.byIds(exam.questionIds);
  const title = `${bi(subject.name)} — ${fill(c.paperTitle, { board: bi(p.board.name), year: fmt.num(p.year, { useGrouping: false }) })}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: title,
    educationalLevel: "SSC",
    hasPart: questions.map((q) => ({
      "@type": "Question",
      eduQuestionType: "Multiple choice",
      text: q.stem,
      acceptedAnswer: { "@type": "Answer", text: q.options[q.answer].text },
    })),
  };
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <h1 className="display-tight text-[2rem] leading-tight font-semibold">{title}</h1>
      <p className="mt-2 text-muted-foreground">{fill(c.paperSub, { subject: bi(subject.name) })} · {fill(c.questions, { n: fmt.num(questions.length) })}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild size="xl">
          <TabLink href={`/exam/${exam.id}`}>{c.sitTest}</TabLink>
        </Button>
        <Button asChild size="xl" variant="outline">
          <TabLink href="/login">{sc.startFree}</TabLink>
        </Button>
      </div>
      <ol className="mt-10 space-y-8">
        {questions.map((q, i) => (
          <li key={q.id} className="border-b pb-8 last:border-0">
            <div className="flex gap-2.5 font-paper text-[1.1rem] leading-relaxed">
              <span className="num shrink-0 font-sans text-muted-foreground">{fmt.num(i + 1)}.</span>
              <div className="min-w-0">
                <MathText text={q.stem} />
                {q.statements && (
                  <ol className="mt-1 space-y-0.5">
                    {q.statements.map((s, k) => (
                      <li key={k}>
                        {["i", "ii", "iii"][k]}. <MathText text={s} />
                      </li>
                    ))}
                  </ol>
                )}
                <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                  {q.options.map((o, k) => (
                    <li key={k} className={k === q.answer ? "font-semibold text-primary" : undefined}>
                      ({optionLabel(k, q.version)}) <MathText text={o.text} />
                    </li>
                  ))}
                </ul>
                <details className="mt-3 rounded-xl bg-surface-2 px-3 py-2 font-sans text-[15px]">
                  <summary className="cursor-pointer font-medium text-primary">{bi({ bn: "ব্যাখ্যা দেখো", en: "Show explanation" })}</summary>
                  <MathText text={q.explanation} as="div" className="mt-2 font-paper leading-relaxed" />
                </details>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
