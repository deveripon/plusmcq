"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Printer, ScanLine } from "lucide-react";
import type { Institution, Paper, Question } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/shared/segmented";
import { MathText } from "@/components/shared/math-text";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel, romanLabel } from "@/lib/format";
import { seeded } from "@/lib/random";
import { subjectById } from "@/data/subjects";
import { orgCopy } from "./copy";

/** PRN-01 and PRN-02: a printable paper in sets, its OMR sheet, and scan upload. */
export function PaperView({ paper, questions, org }: { paper: Paper; questions: Question[]; org: Institution }) {
  const c = useCopy(orgCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [set, setSet] = useState(paper.sets[0]);
  const [view, setView] = useState<"paper" | "omr">("paper");
  const ordered = set === "A" ? questions : seeded(`${paper.id}-${set}`).shuffle(questions);
  const v = questions[0]?.version ?? "bn";

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3" data-no-print>
        <Segmented size="sm" value={set} onChange={setSet} options={paper.sets.map((s) => ({ value: s, label: fill(c.sets, { s }) }))} />
        <Segmented size="sm" value={view} onChange={setView} options={[{ value: "paper", label: c.paperView }, { value: "omr", label: c.omrView }]} />
        <div className="ml-auto flex gap-2">
          <Button size="lg" className="h-10 rounded-xl" onClick={() => window.print()}>
            <Printer />
            {view === "paper" ? c.print : c.printOmr}
          </Button>
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-secondary px-4 text-sm font-medium hover:bg-accent">
            <ScanLine className="size-4" />
            {c.scan}
            <input type="file" accept="image/*,.pdf" multiple className="hidden" onChange={() => toast.success(c.scanDone)} />
          </label>
        </div>
      </div>
      <p className="mb-4 text-[13px] text-muted-foreground" data-no-print>{c.scanSub}</p>

      {view === "paper" ? (
        <article className="mx-auto max-w-[210mm] bg-white p-8 font-paper text-[#111] shadow-[0_10px_40px_-20px_rgba(0,0,0,.35)] ring-1 ring-black/10 print:shadow-none print:ring-0">
          <header className="border-b-2 border-black pb-3 text-center">
            <p className="text-xl font-bold">{org.name}</p>
            <p className="text-[15px]">{paper.title}</p>
            <div className="mt-2 flex justify-between text-[13px]">
              <span>{bi(subjectById.get(paper.subjectId)?.name)}</span>
              <span>{fill(c.sets, { s: set })}</span>
              <span>{fill(c.timeAllowed, { n: fmt.num(paper.minutes) })}</span>
              <span>{fill(c.fullMarks, { n: fmt.num(questions.length) })}</span>
            </div>
          </header>
          <ol className="mt-5 columns-1 gap-8 text-[14px] leading-relaxed sm:columns-2">
            {ordered.map((q, i) => (
              <li key={q.id} className="mb-4 break-inside-avoid">
                <div className="flex gap-1.5">
                  <span className="font-semibold">{fmt.num(i + 1)}.</span>
                  <div>
                    <MathText text={q.stem} />
                    {q.statements && (
                      <div className="mt-0.5">
                        {q.statements.map((s, k) => (
                          <p key={k}>
                            {romanLabel(k)}. <MathText text={s} />
                          </p>
                        ))}
                      </div>
                    )}
                    <div className="mt-1 grid grid-cols-2 gap-x-3">
                      {q.options.map((o, k) => (
                        <span key={k}>
                          ({optionLabel(k, v)}) <MathText text={o.text} />
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </article>
      ) : (
        <article className="mx-auto max-w-[210mm] bg-white p-8 text-[#111] shadow-[0_10px_40px_-20px_rgba(0,0,0,.35)] ring-1 ring-black/10 print:shadow-none print:ring-0">
          <header className="flex items-start justify-between border-b-2 border-black pb-3">
            <div>
              <p className="text-lg font-bold">{org.name}</p>
              <p className="text-[13px]">{c.omrNote}</p>
            </div>
            <div className="grid grid-cols-[auto_auto] gap-x-3 gap-y-1 text-[12px]">
              <span>{c.roll}</span>
              <span className="flex gap-1">{Array.from({ length: 6 }, (_, i) => <span key={i} className="size-5 border border-black" />)}</span>
              <span>{c.setCode}</span>
              <span className="flex gap-1">{paper.sets.map((s) => <span key={s} className={`grid size-5 place-items-center rounded-full border border-black text-[10px] ${s === set ? "bg-black text-white" : ""}`}>{s}</span>)}</span>
            </div>
          </header>
          <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-1.5 sm:grid-cols-3">
            {questions.map((q, i) => (
              <div key={q.id} className="flex items-center gap-2 text-[12px]">
                <span className="num w-6 text-right font-semibold">{fmt.num(i + 1)}</span>
                {[0, 1, 2, 3].map((k) => (
                  <span key={k} className="grid size-5 place-items-center rounded-full border border-black text-[9px]">
                    {optionLabel(k, v)}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <footer className="mt-8 flex justify-end">
            <span className="border-t border-black px-6 pt-1 text-[12px]">{c.studentSign}</span>
          </footer>
        </article>
      )}
    </>
  );
}
