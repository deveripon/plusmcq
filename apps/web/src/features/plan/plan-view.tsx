"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Sparkles } from "lucide-react";
import type { Bilingual, Chapter, Subject } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { BookCover } from "@/components/media/book-cover";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useProgress } from "@/stores/progress-store";
import { cn } from "@/lib/utils";
import { planCopy } from "./copy";
import { ScoreChart } from "./score-chart";
import { useNow } from "@/hooks/use-clock";

interface Week {
  weekOf: string;
  chapterIds: string[];
  done: boolean[];
}

/** PLN-01…04 and AIC-02. */
export function PlanView({ targets, weeks: initial, chapters, subjects, scores, targetScore, predictedGpa, goalGpa }: { targets: { id: string; label: Bilingual; date: string }[]; weeks: Week[]; chapters: Chapter[]; subjects: Subject[]; scores: { label: string; score: number }[]; targetScore: number; predictedGpa: number; goalGpa: number }) {
  const now = useNow();
  const c = useCopy(planCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const target = useProgress((s) => s.todayTarget);
  const setTarget = useProgress((s) => s.setTarget);
  const [weeks, setWeeks] = useState(initial);
  const days = (d: string) => Math.max(0, Math.round((Date.parse(d) - now) / 86_400_000));
  const laps = Math.max(1, Math.round(((days(targets[0].date) * target) / 600) * 10) / 10);

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {targets.map((t, i) => (
          <div key={t.id} className={cn("rounded-3xl p-5", i === 0 ? "bg-graphite text-background" : "bg-card ring-1 ring-border")}>
            <p className="text-[13px] opacity-70">{bi(t.label)}</p>
            <p className="num display-tight mt-1 text-[2.8rem] leading-none font-semibold" suppressHydrationWarning>
              {fmt.num(days(t.date))}
            </p>
            <p className="text-[13px] opacity-70">{c.countdown}</p>
          </div>
        ))}
      </div>

      <Section title={c.dailyTarget}>
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <div className="flex items-baseline justify-between">
            <span className="num display-tight text-3xl font-semibold">{fill(c.perDay, { n: fmt.num(target) })}</span>
          </div>
          <Slider className="mt-4" value={[target]} min={10} max={100} step={5} onValueChange={([v]) => setTarget(v)} aria-label={c.dailyTarget} />
          <p className="num mt-3 text-[13.5px] text-muted-foreground">{fill(c.dailyTargetSub, { n: fmt.num(laps) })}</p>
        </div>
      </Section>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
        <Section title={c.schedule} description={c.scheduleSub}>
          <ol className="space-y-3">
            {weeks.map((w, wi) => (
              <li key={w.weekOf} className={cn("rounded-2xl p-4 ring-1", wi === 0 ? "bg-brand-soft/60 ring-primary/30" : "bg-card ring-border")}>
                <p className="num mb-2 text-[13px] font-semibold text-muted-foreground" suppressHydrationWarning>
                  {wi === 0 ? c.thisWeek : fill(c.weekOf, { d: fmt.date(w.weekOf, { day: "numeric", month: "short" }) })}
                </p>
                {w.chapterIds.length === 0 ? (
                  <p className="text-[15px]">{c.revision}</p>
                ) : (
                  <ul className="space-y-2">
                    {w.chapterIds.map((id, ci) => {
                      const ch = chapters.find((x) => x.id === id);
                      const s = subjects.find((x) => x.id === ch?.subjectId);
                      if (!ch || !s) return null;
                      const done = w.done[ci];
                      return (
                        <li key={id} className="flex items-center gap-3">
                          <button
                            type="button"
                            aria-pressed={done}
                            onClick={() => setWeeks((ws) => ws.map((x, i) => (i === wi ? { ...x, done: x.done.map((d, j) => (j === ci ? !d : d)) } : x)))}
                            className={cn("grid size-6 shrink-0 place-items-center rounded-full border-[1.5px]", done ? "border-primary bg-primary text-primary-foreground" : "border-foreground/30")}
                            aria-label={bi(ch.name)}
                          >
                            {done && <Check className="size-3.5" />}
                          </button>
                          <BookCover subject={s} alt="" className="w-7" sizes="28px" />
                          <span className={cn("min-w-0 flex-1 text-[14.5px]", done && "text-muted-foreground line-through")}>
                            <span className="block truncate">{bi(ch.name)}</span>
                            <span className="block truncate text-[12px] text-muted-foreground">{bi(s.name)}</span>
                          </span>
                          {!done && (
                            <ForwardLink href={`/practice/chapter/${id}`} className="text-[13px] font-medium text-primary">
                              {c.practise}
                            </ForwardLink>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            ))}
          </ol>
          <Button
            variant="outline"
            size="xl"
            className="mt-3 w-full"
            onClick={() => {
              setWeeks((ws) => [ws[0], ...ws.slice(1, -1).map((w) => ({ ...w, chapterIds: [...w.chapterIds].reverse() })), ws[ws.length - 1]]);
              toast.success(c.regenerated);
            }}
          >
            <Sparkles />
            {c.regenerate}
          </Button>
        </Section>

        <Section title={c.target} description={fill(c.targetSub, { t: fmt.num(targetScore) })}>
          <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
            <ScoreChart points={scores} target={targetScore} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <p className="text-[13px] text-muted-foreground">{c.predicted}</p>
              <p className="num display-tight text-3xl font-semibold text-primary">{fmt.num(predictedGpa, { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <p className="text-[13px] text-muted-foreground">{c.goal}</p>
              <p className="num display-tight text-3xl font-semibold">{fmt.num(goalGpa, { minimumFractionDigits: 2 })}</p>
            </div>
          </div>
          <p className="mt-2 text-[13px] text-muted-foreground">{c.onTrack}</p>
        </Section>
      </div>
    </>
  );
}
