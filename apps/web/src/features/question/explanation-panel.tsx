"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AlertTriangle, BookOpenText, MessagesSquare, Repeat2, ThumbsDown, ThumbsUp, Wand2, HelpCircle } from "lucide-react";
import type { Question } from "@plusmcq/contracts";
import { MathText } from "@/components/shared/math-text";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel } from "@/lib/format";
import { useProgress } from "@/stores/progress-store";
import { cn } from "@/lib/utils";
import { conceptById } from "@/data/concepts";
import { questionCopy } from "./copy";
import { ConceptSheet } from "./concept-sheet";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { TutorChat } from "@/features/tutor/tutor-chat";
import { tutorCopy } from "@/features/tutor/copy";

/**
 * What a student sees after answering: the written explanation (WRL-02), the trap (WRL-03),
 * why their option was wrong (AIX-03), a simpler version (AIX-02), the concept card (WRL-01),
 * a similar question (WRL-04), Ask AI (TUT-01) and a helpful vote (WRL-06).
 */
export function ExplanationPanel({ question, choice, onSimilar, className }: { question: Question; choice: number | null; onSimilar?: () => void; className?: string }) {
  const c = useCopy(questionCopy);
  const tc = useCopy(tutorCopy);
  const vote = useProgress((s) => s.vote);
  const voted = useProgress((s) => s.helpful[question.id]);
  const [simple, setSimple] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  const [conceptOpen, setConceptOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const correct = choice === question.answer;
  const v = question.version;
  const concept = question.conceptCardId ? conceptById.get(question.conceptCardId) : undefined;
  const wrongNote = choice !== null && !correct ? question.options[choice].note : undefined;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-[13px] font-semibold text-muted-foreground">{c.explanation}</p>
          <p className="text-[13px] font-medium text-primary">{fill(c.answerIs, { label: optionLabel(question.answer, v) })}</p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={simple ? "s" : "e"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
            {simple && <p className="mb-1 text-[12px] font-semibold text-lagoon-ink">{c.simplerTitle}</p>}
            <MathText text={simple && question.simpler ? question.simpler : question.explanation} as="div" className="font-paper text-[1.02rem] leading-[1.8]" />
          </motion.div>
        </AnimatePresence>

        {question.trap && (
          <div className="mt-3 flex gap-2.5 rounded-xl bg-marigold-soft p-3 text-[14.5px] leading-relaxed text-marigold-ink">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <div>
              <p className="font-semibold">{c.trap}</p>
              <MathText text={question.trap} />
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {whyOpen && wrongNote && choice !== null && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-3 rounded-xl bg-coral-soft p-3 text-[14.5px] leading-relaxed text-coral-ink">
                <p className="font-semibold">{fill(c.whyWrongTitle, { label: optionLabel(choice, v) })}</p>
                <MathText text={wrongNote} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-3 flex flex-wrap gap-2">
          {question.simpler && (
            <ActionChip active={simple} onClick={() => setSimple((s) => !s)} icon={<Wand2 />}>
              {c.simpler}
            </ActionChip>
          )}
          {wrongNote && (
            <ActionChip active={whyOpen} onClick={() => setWhyOpen((s) => !s)} icon={<HelpCircle />}>
              {c.whyWrong}
            </ActionChip>
          )}
          {concept && (
            <ActionChip onClick={() => setConceptOpen(true)} icon={<BookOpenText />}>
              {c.concept}
            </ActionChip>
          )}
          {onSimilar && (
            <ActionChip onClick={onSimilar} icon={<Repeat2 />}>
              {c.similar}
            </ActionChip>
          )}
          <ActionChip onClick={() => setAiOpen(true)} icon={<MessagesSquare />}>
            {c.askAi}
          </ActionChip>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-1 text-[13px] text-muted-foreground">
        <span>{voted ? c.thanks : c.helpful}</span>
        <span className="flex gap-1">
          <button type="button" aria-pressed={voted === "up"} aria-label="👍" onClick={() => vote(question.id, "up")} className={cn("grid size-9 place-items-center rounded-lg hover:bg-muted", voted === "up" && "bg-brand-soft text-primary")}>
            <ThumbsUp className="size-4" />
          </button>
          <button type="button" aria-pressed={voted === "down"} aria-label="👎" onClick={() => vote(question.id, "down")} className={cn("grid size-9 place-items-center rounded-lg hover:bg-muted", voted === "down" && "bg-coral-soft text-coral")}>
            <ThumbsDown className="size-4" />
          </button>
        </span>
      </div>

      <ConceptSheet concept={concept} open={conceptOpen} onOpenChange={setConceptOpen} />
      <ResponsiveSheet open={aiOpen} onOpenChange={setAiOpen} title={tc.title} description={tc.aboutQuestion} className="md:max-w-xl">
        <TutorChat question={question} compact initial={[{ id: "q0", role: "student", text: fill(tc.startWhy, { label: optionLabel(question.answer, v) }), at: new Date().toISOString() }, { id: "q1", role: "tutor", text: v === "bn" ? `চলো দেখি। প্রথমে বলো, প্রশ্নটা কোন ধারণা যাচাই করছে বলে তোমার মনে হয়?` : `Let's see. First, which idea do you think this question is testing?`, at: new Date().toISOString(), grounding: [{ kind: "question", id: question.id }] }]} />
      </ResponsiveSheet>
    </div>
  );
}

function ActionChip({ children, onClick, icon, active }: { children: React.ReactNode; onClick: () => void; icon: React.ReactNode; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn("pressable inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-medium ring-1 [&_svg]:size-4", active ? "bg-lagoon-soft text-lagoon-ink ring-lagoon/40" : "bg-background ring-border hover:bg-muted")}
    >
      {icon}
      {children}
    </button>
  );
}
