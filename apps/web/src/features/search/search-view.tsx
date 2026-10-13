"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Question, Subject } from "@plusmcq/contracts";
import { ChipRow } from "@/components/shared/segmented";
import { EmptyState } from "@/components/shared/empty-state";
import { MathText } from "@/components/shared/math-text";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { QuestionMeta } from "@/features/question/question-meta";
import { searchCopy } from "./copy";
import { QuestionSheet } from "./question-sheet";

const POPULAR = ["ত্বরণ", "ভার্নিয়ার", "মোল", "রোধ", "কোষ", "acceleration"];

/** SRC-01: full-text search across the bank, filtered by subject and board. */
export function SearchView({ questions, subjects }: { questions: Question[]; subjects: Subject[] }) {
  const c = useCopy(searchCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [text, setText] = useState("");
  const [subject, setSubject] = useState("all");
  const [board, setBoard] = useState<"all" | "board">("all");
  const [open, setOpen] = useState<Question | undefined>();
  const query = useDeferredValue(text);

  const results = useMemo(() => {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return questions.filter((q) => {
      if (subject !== "all" && q.subjectId !== subject) return false;
      if (board === "board" && !q.board) return false;
      const hay = [q.stem, ...(q.statements ?? []), ...q.options.map((o) => o.text), q.explanation].join(" ").toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [questions, query, subject, board]);

  return (
    <>
      <div className="sticky top-[calc(var(--safe-top)+3.5rem)] z-10 -mx-4 bg-background px-4 pt-1 pb-3 sm:-mx-6 sm:px-6 lg:top-16">
        <label className="flex h-12 items-center gap-2.5 rounded-2xl bg-card px-4 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary/50">
          <Search className="size-5 text-muted-foreground" aria-hidden />
          <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={c.placeholder} className="h-full flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground" type="search" enterKeyHint="search" aria-label={c.title} />
          {text && (
            <button type="button" onClick={() => setText("")} className="grid size-7 place-items-center rounded-full bg-muted" aria-label="clear">
              <X className="size-4" />
            </button>
          )}
        </label>
        <div className="mt-3 space-y-2">
          <ChipRow value={subject} onChange={setSubject} options={[{ value: "all", label: c.allSubjects }, ...subjects.map((s) => ({ value: s.id, label: bi(s.name) }))]} />
          <ChipRow value={board} onChange={setBoard} options={[{ value: "all", label: c.allTypes }, { value: "board", label: c.boardOnly }]} />
        </div>
      </div>

      {!query.trim() ? (
        <div className="pt-6">
          <p className="mb-2 text-sm font-semibold">{c.recent}</p>
          <div className="flex flex-wrap gap-2">
            {POPULAR.map((p) => (
              <button key={p} type="button" onClick={() => setText(p)} className="rounded-full bg-muted px-3.5 py-2 text-sm hover:bg-accent">
                {p}
              </button>
            ))}
          </div>
          <EmptyState art="magnifying-glass-tilted-left" title={c.start} body={c.startBody} />
        </div>
      ) : results.length === 0 ? (
        <EmptyState art="thinking-face" title={c.none} body={c.noneBody} />
      ) : (
        <>
          <p className="num mb-2 text-sm text-muted-foreground" aria-live="polite">
            {fill(c.results, { n: fmt.num(results.length) })}
          </p>
          <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
            {results.slice(0, 50).map((q) => (
              <li key={q.id}>
                <button type="button" onClick={() => setOpen(q)} className="w-full p-4 text-left hover:bg-muted/50">
                  <QuestionMeta question={q} />
                  <MathText text={q.stem} className="mt-2 line-clamp-2 font-paper text-[16px] leading-relaxed" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <QuestionSheet question={open} open={Boolean(open)} onOpenChange={(o) => !o && setOpen(undefined)} />
    </>
  );
}
