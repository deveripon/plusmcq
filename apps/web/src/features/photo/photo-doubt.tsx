"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { Camera, ImageUp, ScanLine } from "lucide-react";
import type { Question, StemSet } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MathText } from "@/components/shared/math-text";
import { ForwardLink } from "@/components/shared/nav-link";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { PHOTO_DEMO } from "@/data/tutor";
import { QuestionView } from "@/features/question/question-view";
import { photoCopy } from "./copy";

type Step = "pick" | "reading" | "result";

/** PHO-01, PHO-02: photo → text → bank match first, tutor second. */
export function PhotoDoubt({ match, stemSet }: { match: Question; stemSet?: StemSet }) {
  const c = useCopy(photoCopy);
  const { fmt } = usePrefs();
  const [step, setStep] = useState<Step>("pick");
  const [image, setImage] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"ocr" | "search">("ocr");
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);

  function run(src: string) {
    setImage(src);
    setStep("reading");
    setPhase("ocr");
    setTimeout(() => setPhase("search"), 1300);
    setTimeout(() => {
      setText(PHOTO_DEMO.ocrText);
      setStep("result");
    }, 2400);
  }
  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) run(URL.createObjectURL(f));
  }

  return (
    <div>
      <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
      <input ref={gallery} type="file" accept="image/*" className="hidden" onChange={onFile} />
      <AnimatePresence mode="wait">
        {step === "pick" && (
          <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="grid aspect-[4/3] place-items-center rounded-3xl border-2 border-dashed border-border bg-card text-center">
              <div className="px-6">
                <ScanLine className="mx-auto size-12 text-muted-foreground" aria-hidden />
                <p className="mt-3 text-[15px] text-muted-foreground">{c.tips}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button size="xl" onClick={() => camera.current?.click()}>
                <Camera />
                {c.take}
              </Button>
              <Button size="xl" variant="secondary" onClick={() => gallery.current?.click()}>
                <ImageUp />
                {c.upload}
              </Button>
            </div>
            <Button size="xl" variant="ghost" className="mt-2 w-full" onClick={() => run("/images/sample-question.svg")}>
              {c.sample}
            </Button>
            <p className="mt-2 text-center text-[12.5px] text-muted-foreground">{c.limit}</p>
          </motion.div>
        )}
        {step !== "pick" && image && (
          <motion.div key="work" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="relative overflow-hidden rounded-3xl bg-muted ring-1 ring-border">
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the student's own photo */}
              <img src={image} alt="" className="max-h-72 w-full object-contain" />
              {step === "reading" && (
                <>
                  <motion.span className="absolute inset-x-0 h-0.5 bg-primary shadow-[0_0_16px_4px_var(--primary)]" initial={{ top: "0%" }} animate={{ top: ["0%", "100%", "0%"] }} transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }} />
                  <span className="absolute inset-x-0 bottom-0 bg-background/90 px-4 py-2.5 text-center text-sm font-medium">{phase === "ocr" ? c.reading : c.searching}</span>
                </>
              )}
            </div>
            {step === "result" && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-4">
                <div>
                  <p className="text-sm font-semibold">{c.readText}</p>
                  <p className="text-[12.5px] text-muted-foreground">{c.editHint}</p>
                  <Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-2 min-h-20 font-paper text-[15px]" />
                </div>
                <div className="rounded-3xl bg-paper p-4 ring-1 ring-paper-line sm:p-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-primary">{c.match}</span>
                    <Pill tone="brand">{fill(c.confidence, { p: fmt.pct(PHOTO_DEMO.confidence) })}</Pill>
                  </div>
                  <QuestionView question={match} number={1} stemSet={stemSet} stemFirstNumber={1} choice={null} revealed />
                  <MathText text={match.explanation} as="div" className="mt-4 font-paper text-[15px] leading-relaxed text-foreground/85" />
                  <p className="mt-3 text-[12.5px] text-muted-foreground">{c.verifiedNote}</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <Button asChild size="xl">
                    <ForwardLink href={`/practice/similar/${match.id}`}>{c.practiseSimilar}</ForwardLink>
                  </Button>
                  <Button asChild size="xl" variant="secondary">
                    <ForwardLink href="/tutor">{c.askTutor}</ForwardLink>
                  </Button>
                  <Button size="xl" variant="ghost" onClick={() => { setStep("pick"); setImage(null); }}>
                    {c.another}
                  </Button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
