"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Flag, Plus, Sparkles } from "lucide-react";
import type { Question, Subject } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ChipRow } from "@/components/shared/segmented";
import { MathText } from "@/components/shared/math-text";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { QuestionMeta } from "@/features/question/question-meta";
import { questionCopy } from "@/features/question/copy";
import { orgCopy } from "./copy";

/** TCH-01, TCH-02, TCH-03: browse the verified bank, build a paper, suggest fixes. */
export function BankView({ questions, subjects }: { questions: Question[]; subjects: Subject[] }) {
  const c = useCopy(orgCopy);
  const qc = useCopy(questionCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const [subject, setSubject] = useState("all");
  const [diff, setDiff] = useState<"all" | "easy" | "medium" | "hard">("all");
  const [picked, setPicked] = useState<string[]>([]);
  const [flagFor, setFlagFor] = useState<Question | null>(null);
  const list = useMemo(() => questions.filter((q) => (subject === "all" || q.subjectId === subject) && (diff === "all" || q.difficulty === diff)), [questions, subject, diff]);

  return (
    <>
      <div className="mb-4 flex items-center gap-4 rounded-2xl bg-lagoon-soft p-4 text-lagoon-ink">
        <Sparkles className="size-6 shrink-0" />
        <div className="flex-1">
          <p className="font-semibold">{c.autoBuild}</p>
          <p className="text-[13.5px] opacity-90">{c.autoBuildSub}</p>
        </div>
        <Button size="lg" className="h-10 rounded-xl bg-lagoon text-white hover:bg-lagoon/90" onClick={() => { toast.success(c.built); router.push("/org/papers/pp-1"); }}>
          {c.build}
        </Button>
      </div>
      <div className="space-y-2">
        <ChipRow value={subject} onChange={setSubject} options={[{ value: "all", label: c.filterSubject }, ...subjects.map((s) => ({ value: s.id, label: bi(s.name) }))]} />
        <ChipRow value={diff} onChange={setDiff} options={[{ value: "all", label: c.filterDifficulty }, { value: "easy", label: qc.easy }, { value: "medium", label: qc.medium }, { value: "hard", label: qc.hard }]} />
      </div>
      <ul className="mt-4 space-y-2.5 pb-24">
        {list.map((q) => {
          const on = picked.includes(q.id);
          return (
            <li key={q.id} className={cn("rounded-2xl bg-card p-4 ring-1", on ? "ring-2 ring-primary" : "ring-border")}>
              <QuestionMeta question={q} />
              <MathText text={q.stem} className="mt-2 block font-paper text-[15.5px] leading-relaxed" />
              <p className="mt-1.5 text-[13px] text-primary">
                ({optionLabel(q.answer, q.version)}) <MathText text={q.options[q.answer].text} />
              </p>
              <div className="mt-3 flex gap-2">
                <Button size="lg" variant={on ? "soft" : "outline"} className="h-9 rounded-xl" onClick={() => setPicked(on ? picked.filter((x) => x !== q.id) : [...picked, q.id])}>
                  {on ? <Check /> : <Plus />}
                  {on ? c.added : c.addToPaper}
                </Button>
                <Button size="lg" variant="ghost" className="h-9 rounded-xl text-muted-foreground" onClick={() => setFlagFor(q)}>
                  <Flag />
                  {c.flag}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      {picked.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background px-4 py-3 pb-safe lg:left-64">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <span className="num font-medium">{fill(c.selected, { n: fmt.num(picked.length) })}</span>
            <Button size="xl" onClick={() => { toast.success(c.built); router.push("/org/papers/pp-3"); }}>
              {c.makePaper}
            </Button>
          </div>
        </div>
      )}
      <ResponsiveSheet
        open={Boolean(flagFor)}
        onOpenChange={(o) => !o && setFlagFor(null)}
        title={c.flagTitle}
        footer={
          <Button size="xl" className="w-full" onClick={() => { setFlagFor(null); toast.success(c.flagSent); }}>
            {c.flag}
          </Button>
        }
      >
        {flagFor && <MathText text={flagFor.stem} as="p" className="mb-3 font-paper text-[15px] text-muted-foreground" />}
        <Textarea className="min-h-28" />
      </ResponsiveSheet>
    </>
  );
}
