"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Question } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { ChipRow } from "@/components/shared/segmented";
import { EmptyState } from "@/components/shared/empty-state";
import { MathText } from "@/components/shared/math-text";
import { ForwardLink } from "@/components/shared/nav-link";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel } from "@/lib/format";
import { useProgress } from "@/stores/progress-store";
import { subjectById } from "@/data/subjects";
import { cn } from "@/lib/utils";
import { QuestionView } from "@/features/question/question-view";
import { reviewCopy } from "./copy";

/** REV-01, REV-04: every wrong answer, grouped by subject, with one-tap retry. */
export function MistakeBook({ questions }: { questions: Question[] }) {
  const c = useCopy(reviewCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const mistakes = useProgress((s) => s.mistakes);
  const resolve = useProgress((s) => s.resolveMistake);
  const [filter, setFilter] = useState<"open" | "fixed" | "all">("open");
  const [subject, setSubject] = useState<string>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const rows = Object.entries(mistakes)
    .map(([id, m]) => ({ id, m, q: byId.get(id) }))
    .filter((r): r is { id: string; m: (typeof mistakes)[string]; q: Question } => Boolean(r.q))
    .filter((r) => (filter === "all" ? true : filter === "open" ? !r.m.resolved : r.m.resolved))
    .filter((r) => subject === "all" || r.q.subjectId === subject)
    .sort((a, b) => b.m.at.localeCompare(a.m.at));
  const subjects = Array.from(new Set(Object.keys(mistakes).map((id) => byId.get(id)?.subjectId).filter(Boolean))) as string[];
  const openCount = Object.values(mistakes).filter((m) => !m.resolved).length;

  return (
    <div className="space-y-4">
      <ChipRow
        value={filter}
        onChange={setFilter}
        options={[
          { value: "open", label: `${c.filterOpen} · ${fmt.num(openCount)}` },
          { value: "fixed", label: c.filterFixed },
          { value: "all", label: c.filterAll },
        ]}
      />
      <ChipRow value={subject} onChange={setSubject} options={[{ value: "all", label: c.filterAll }, ...subjects.map((s) => ({ value: s, label: bi(subjectById.get(s)!.name) }))]} />

      {rows.length === 0 ? (
        <EmptyState art="party-popper" title={c.emptyMistakes} body={c.emptyMistakesBody} />
      ) : (
        <ul className="space-y-2.5">
          <AnimatePresence initial={false}>
            {rows.map(({ id, m, q }) => {
              const isOpen = openId === id;
              return (
                <motion.li key={id} layout exit={{ opacity: 0, x: -40 }} className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                  <button type="button" onClick={() => setOpenId(isOpen ? null : id)} className="flex w-full items-start gap-3 p-4 text-left" aria-expanded={isOpen}>
                    <span className="min-w-0 flex-1">
                      <span className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="text-[12.5px] text-muted-foreground">{bi(subjectById.get(q.subjectId)?.name)}</span>
                        <Pill tone="coral">{fill(c.yourAnswer, { label: optionLabel(m.choice, q.version) })}</Pill>
                        <Pill tone="brand">{fill(c.correctAnswer, { label: optionLabel(q.answer, q.version) })}</Pill>
                        {m.timesWrong > 1 && <Pill tone="marigold">{fill(c.wrongTimes, { n: fmt.num(m.timesWrong) })}</Pill>}
                      </span>
                      <MathText text={q.stem} className={cn("block font-paper text-[16px] leading-relaxed", !isOpen && "line-clamp-2")} />
                    </span>
                    <ChevronDown className={cn("mt-1 size-5 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                  </button>
                  {isOpen && (
                    <div className="border-t bg-paper p-4">
                      <QuestionView question={q} number={1} choice={m.choice} revealed showMeta={false} />
                      <MathText text={q.explanation} as="div" className="mt-4 font-paper text-[15px] leading-relaxed text-foreground/80" />
                      {!m.resolved && (
                        <Button variant="soft" size="xl" className="mt-4 w-full" onClick={() => resolve(id)}>
                          {c.markFixed}
                        </Button>
                      )}
                    </div>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      {openCount > 0 && (
        <div className="sticky bottom-[calc(var(--tabbar-h)+var(--safe-bottom)+12px)] lg:bottom-6">
          <Button asChild size="xl" className="w-full shadow-lg">
            <ForwardLink href="/practice/mistakes">{c.retryAll}</ForwardLink>
          </Button>
        </div>
      )}
    </div>
  );
}
