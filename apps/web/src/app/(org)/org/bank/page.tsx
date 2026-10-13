import type { Metadata } from "next";
import type { Board, ClassLevel, QuestionTag } from "@plusmcq/contracts";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { BankView, type BankFilters } from "@/features/org/bank-view";
import { SUBJECTS } from "@/data/subjects";
import { chaptersOf } from "@/data/syllabus";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).bankTitle };
}

const one = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);

/** TCH-01: the full verified bank, filtered on the server so only one page of questions is sent. */
export default async function BankPage(props: PageProps<"/org/bank">) {
  const sp = await props.searchParams;
  const f: BankFilters = {
    cls: Number(one(sp.cls) ?? 9) as ClassLevel,
    subject: one(sp.s),
    chapter: one(sp.ch),
    difficulty: one(sp.d) as BankFilters["difficulty"],
    tag: one(sp.t) as QuestionTag | undefined,
    board: one(sp.b) as Board | undefined,
    year: one(sp.y) ? Number(one(sp.y)) : undefined,
    version: one(sp.v) === "en" ? "en" : "bn",
    text: one(sp.q),
  };
  const show = Math.min(300, Number(one(sp.n) ?? 30) || 30);
  const subjects = SUBJECTS.filter((s) => s.classes.includes(f.cls));
  const subject = subjects.find((s) => s.id === f.subject);
  const chapters = subject ? chaptersOf(subject.id) : [];
  const [c, found] = await Promise.all([
    getCopy(orgCopy),
    api.questions.search({ verified: true, version: f.version, subjectId: subject?.id, chapterId: chapters.some((ch) => ch.id === f.chapter) ? f.chapter : undefined, tag: f.tag, board: f.board, difficulty: f.difficulty, text: f.text }),
  ]);
  const inClass = new Set(subjects.map((s) => s.id));
  const list = found.filter((q) => inClass.has(q.subjectId) && (!f.year || q.board?.year === f.year));
  return (
    <Screen width="wide">
      <PageHeader title={c.bankTitle} subtitle={c.bankSub} />
      <BankView questions={list.slice(0, show)} total={list.length} filters={f} subjects={subjects} chapters={chapters} show={show} />
    </Screen>
  );
}
