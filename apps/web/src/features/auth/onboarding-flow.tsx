"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import type { ClassLevel, ExamGoal, Group, Question, Version } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Segmented } from "@/components/shared/segmented";
import { MathText } from "@/components/shared/math-text";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { classLabel, GOAL_LABEL, GROUP_LABEL, VERSION_LABEL } from "@/lib/labels";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { useAccount } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { topicById } from "@/data/syllabus";
import { QuestionView } from "@/features/question/question-view";
import { authCopy } from "./copy";

type StepId = "class" | "group" | "version" | "goal" | "consent" | "placement" | "win";

const GROUP_ART: Record<Group, string> = { science: "microscope", business: "bar-chart", humanities: "scroll", general: "books" };
const GOALS_FOR = (cls: ClassLevel): ExamGoal[] => (cls === 5 ? ["scholarship-5", "term"] : cls === 8 ? ["scholarship-8", "term"] : cls >= 11 ? ["hsc", "term"] : cls >= 9 ? ["ssc", "term"] : ["term"]);
const GOAL_ART: Record<ExamGoal, string> = { ssc: "graduation-cap", hsc: "graduation-cap", term: "memo", "scholarship-5": "sports-medal", "scholarship-8": "sports-medal" };

/** ONB-01, ONB-02, ONB-03, ONB-06 and PRV-01: class, group, version, goal, a short placement quiz and a first win. */
export function OnboardingFlow({ placement, firstWin }: { placement: Record<string, Question[]>; firstWin: Record<string, Question> }) {
  const c = useCopy(authCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const setProfile = useAccount((s) => s.setProfile);
  const signIn = useAccount((s) => s.signIn);
  const recordAnswer = useProgress((s) => s.recordAnswer);
  const [cls, setCls] = useState<ClassLevel | null>(null);
  const [group, setGroup] = useState<Group>("science");
  const [version, setVersion] = useState<Version>("bn");
  const [goal, setGoal] = useState<ExamGoal | null>(null);
  const [guardian, setGuardian] = useState("");
  const [relation, setRelation] = useState<"mother" | "father" | "other">("mother");
  const [consent, setConsent] = useState<"idle" | "waiting" | "given">("idle");
  const [pIndex, setPIndex] = useState(0);
  const [pAnswers, setPAnswers] = useState<(number | null)[]>([]);
  const [win, setWin] = useState<number | null>(null);
  const [step, setStep] = useState<StepId>("class");

  const steps: StepId[] = useMemo(() => ["class", ...(cls && cls >= 9 ? (["group"] as StepId[]) : []), "version", "goal", "consent", "placement", "win"], [cls]);
  const i = steps.indexOf(step);
  const key = cls && cls >= 9 ? "c910" : cls === 8 ? "c8" : cls === 7 || cls === 6 ? "c6" : "c5";
  const pq = placement[key] ?? [];
  const wq = firstWin[key];
  const next = () => setStep(steps[Math.min(steps.length - 1, i + 1)]);
  const back = () => setStep(steps[Math.max(0, i - 1)]);

  useEffect(() => {
    if (consent !== "waiting") return;
    const id = setTimeout(() => setConsent("given"), 2200);
    return () => clearTimeout(id);
  }, [consent]);

  function finish() {
    if (cls) setProfile({ classLevel: cls, group: cls >= 9 ? group : "general", version, goal: goal ?? "term" });
    signIn("student");
    router.replace("/today");
  }

  const placementDone = pAnswers.length >= pq.length && pq.length > 0;
  const placementScore = pAnswers.filter((a, k) => a === pq[k]?.answer).length;

  return (
    <div className="flex min-h-[70dvh] flex-col">
      <div className="mb-6 flex items-center gap-3">
        {i > 0 && step !== "win" && (
          <button type="button" onClick={back} className="grid size-9 place-items-center rounded-xl hover:bg-muted" aria-label={c.back}>
            <ArrowLeft className="size-5" />
          </button>
        )}
        <div className="flex flex-1 gap-1.5" aria-label={fill(c.step, { i: fmt.num(i + 1), n: fmt.num(steps.length) })}>
          {steps.map((s, k) => (
            <span key={s} className={cn("h-1.5 flex-1 rounded-full transition-colors", k <= i ? "bg-primary" : "bg-muted")} />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }} className="flex flex-1 flex-col">
          {step === "class" && (
            <>
              <h1 className="display-tight text-[1.9rem] font-semibold">{c.classTitle}</h1>
              <div className="mt-6 grid grid-cols-4 gap-2.5">
                {([5, 6, 7, 8, 9, 10, 11, 12] as ClassLevel[]).map((n) => (
                  <button key={n} type="button" aria-pressed={cls === n} onClick={() => { setCls(n); haptic("tap"); }} className={cn("pressable flex aspect-square flex-col items-center justify-center rounded-2xl ring-1", cls === n ? "bg-primary text-primary-foreground ring-primary" : "bg-card ring-border hover:ring-foreground/25")}>
                    <span className="num display-tight text-[1.8rem] leading-none font-semibold">{fmt.num(n)}</span>
                    <span className="mt-1 text-[11px] opacity-75">{n >= 11 ? "HSC" : n >= 9 ? "SSC" : bi({ bn: "শ্রেণি", en: "Class" })}</span>
                  </button>
                ))}
              </div>
              {cls && <p className="mt-4 text-center text-muted-foreground">{bi(classLabel(cls))}</p>}
            </>
          )}
          {step === "group" && (
            <>
              <h1 className="display-tight text-[1.9rem] font-semibold">{c.groupTitle}</h1>
              <div className="mt-6 space-y-2.5">
                {(["science", "business", "humanities"] as Group[]).map((g) => (
                  <Tile key={g} on={group === g} onClick={() => setGroup(g)} art={GROUP_ART[g]} label={bi(GROUP_LABEL[g])} />
                ))}
              </div>
            </>
          )}
          {step === "version" && (
            <>
              <h1 className="display-tight text-[1.9rem] font-semibold">{c.versionTitle}</h1>
              <p className="mt-2 text-muted-foreground">{c.versionSub}</p>
              <div className="mt-6 space-y-2.5">
                <Tile on={version === "bn"} onClick={() => setVersion("bn")} art="green-book" label={bi(VERSION_LABEL.bn)} sub="বাংলা মাধ্যম" />
                <Tile on={version === "en"} onClick={() => setVersion("en")} art="blue-book" label={bi(VERSION_LABEL.en)} sub="English medium (NCTB)" />
              </div>
            </>
          )}
          {step === "goal" && cls && (
            <>
              <h1 className="display-tight text-[1.9rem] font-semibold">{c.goalTitle}</h1>
              <p className="mt-2 text-muted-foreground">{c.goalSub}</p>
              <div className="mt-6 space-y-2.5">
                {GOALS_FOR(cls).map((g) => (
                  <Tile key={g} on={goal === g} onClick={() => setGoal(g)} art={GOAL_ART[g]} label={bi(GOAL_LABEL[g])} />
                ))}
              </div>
            </>
          )}
          {step === "consent" && (
            <>
              <Emoji3D name="house" size={64} />
              <h1 className="display-tight mt-3 text-[1.9rem] font-semibold">{c.consentTitle}</h1>
              <p className="mt-2 text-muted-foreground">{c.consentSub}</p>
              {consent === "given" ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-6 flex gap-3 rounded-2xl bg-brand-soft p-4 text-brand-ink">
                  <Check className="mt-0.5 size-5 shrink-0" />
                  <p>{c.consentGiven}</p>
                </motion.div>
              ) : (
                <div className="mt-6 space-y-4">
                  <div>
                    <p className="mb-2 text-sm font-medium">{c.relation}</p>
                    <Segmented value={relation} onChange={setRelation} options={[{ value: "mother", label: c.mother }, { value: "father", label: c.father }, { value: "other", label: c.other }]} />
                  </div>
                  <label className="block">
                    <span className="text-sm font-medium">{c.guardianPhone}</span>
                    <Input value={guardian} onChange={(e) => setGuardian(e.target.value.replace(/[^\d]/g, "").slice(0, 11))} inputMode="tel" placeholder="01XXXXXXXXX" className="num mt-1.5 h-12 text-base" disabled={consent === "waiting"} />
                  </label>
                  {consent === "waiting" && (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" />
                      {c.waitingConsent}
                    </p>
                  )}
                </div>
              )}
              <p className="mt-4 text-[13px] text-muted-foreground">{c.consentWhat}</p>
            </>
          )}
          {step === "placement" && (
            <>
              <h1 className="display-tight text-[1.9rem] font-semibold">{c.placementTitle}</h1>
              <p className="mt-2 text-muted-foreground">{c.placementSub}</p>
              {placementDone ? (
                <div className="mt-6 rounded-2xl bg-lagoon-soft p-4 text-lagoon-ink">
                  {fill(c.placementResult, { n: fmt.num(placementScore), topic: bi(topicById.get(pq[0].topicId)?.name) })}
                </div>
              ) : (
                pq[pIndex] && (
                  <div className="mt-6 rounded-3xl bg-paper p-4 ring-1 ring-paper-line">
                    <QuestionView
                      question={pq[pIndex]}
                      number={pIndex + 1}
                      choice={pAnswers[pIndex] ?? null}
                      revealed={false}
                      showMeta={false}
                      onChoose={(o) => {
                        setPAnswers((a) => [...a, o]);
                        setTimeout(() => setPIndex((k) => k + 1), 380);
                      }}
                    />
                  </div>
                )
              )}
            </>
          )}
          {step === "win" && wq && (
            <>
              {win === null ? (
                <>
                  <h1 className="display-tight text-[1.9rem] font-semibold">{c.winTitle}</h1>
                  <p className="mt-2 text-muted-foreground">{c.winSub}</p>
                  <div className="mt-6 rounded-3xl bg-paper p-4 ring-1 ring-paper-line">
                    <QuestionView
                      question={wq}
                      number={1}
                      choice={null}
                      revealed={false}
                      showMeta={false}
                      onChoose={(o) => {
                        recordAnswer(wq, o, 4000, "onboarding");
                        setWin(o);
                        haptic(o === wq.answer ? "success" : "error");
                      }}
                    />
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <motion.div initial={{ scale: 0.3, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 240, damping: 12 }}>
                    <Emoji3D name={win === wq.answer ? "party-popper" : "seedling"} size={110} className="mx-auto" priority />
                  </motion.div>
                  <h1 className="display-tight mt-3 text-[2rem] font-semibold">{win === wq.answer ? c.winDone : c.winMiss}</h1>
                  <p className="mx-auto mt-2 max-w-sm text-muted-foreground">{win === wq.answer ? c.winBody : c.winMissBody}</p>
                  <div className="mt-5 rounded-3xl bg-paper p-4 text-left ring-1 ring-paper-line">
                    <QuestionView question={wq} number={1} choice={win} revealed showMeta={false} />
                    <MathText text={wq.explanation} as="div" className="mt-3 font-paper text-[15px] leading-relaxed text-foreground/80" />
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="sticky bottom-0 mt-6 bg-background pt-3 pb-[calc(var(--safe-bottom)+12px)]">
        {step === "consent" && consent !== "given" ? (
          <>
            <Button size="xl" className="w-full" disabled={guardian.length < 11 || consent === "waiting"} onClick={() => setConsent("waiting")}>
              {c.sendConsent}
            </Button>
            <Button size="xl" variant="ghost" className="mt-1 w-full" onClick={next}>
              {c.over18}
            </Button>
          </>
        ) : step === "placement" && !placementDone ? (
          <Button size="xl" variant="ghost" className="w-full" onClick={next}>
            {c.skip}
          </Button>
        ) : step === "win" ? (
          <Button size="xl" className="w-full" disabled={win === null} onClick={finish}>
            {c.go}
          </Button>
        ) : (
          <Button size="xl" className="w-full" disabled={(step === "class" && !cls) || (step === "goal" && !goal)} onClick={next}>
            {c.next}
          </Button>
        )}
      </div>
    </div>
  );
}

/** One big tappable choice on an onboarding step. */
function Tile({ on, onClick, art, label, sub }: { on: boolean; onClick: () => void; art?: string; label: string; sub?: string }) {
  return (
    <button type="button" aria-pressed={on} onClick={() => { haptic("tap"); onClick(); }} className={cn("pressable flex w-full items-center gap-3 rounded-2xl p-4 text-left ring-1 transition", on ? "bg-brand-soft ring-2 ring-primary" : "bg-card ring-border hover:ring-foreground/25")}>
      {art && <Emoji3D name={art} size={40} />}
      <span className="min-w-0 flex-1">
        <span className="block text-[1.05rem] font-semibold">{label}</span>
        {sub && <span className="block text-[13px] text-muted-foreground">{sub}</span>}
      </span>
      {on && <Check className="size-5 text-primary" />}
    </button>
  );
}
