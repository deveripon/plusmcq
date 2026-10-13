"use client";

import { ArrowRight, Radio } from "lucide-react";
import type { Bilingual, Chapter, LiveExam, Subject, Topic } from "@plusmcq/contracts";
import { BookCover } from "@/components/media/book-cover";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Meter } from "@/components/shared/progress-ring";
import { ForwardLink } from "@/components/shared/nav-link";
import { Countdown } from "@/components/shared/countdown";
import { MathText } from "@/components/shared/math-text";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useProgress } from "@/stores/progress-store";
import { cn } from "@/lib/utils";
import { LEAGUE_TIERS } from "@/data/game";
import { todayCopy } from "./copy";
import { useNow } from "@/hooks/use-clock";

/** SYL-06: one tap back into the set you left. */
export function ContinueCard({ subject, chapter, topic, answered, of }: { subject: Subject; chapter: Chapter; topic: Topic; answered: number; of: number }) {
  const c = useCopy(todayCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  return (
    <ForwardLink href={`/practice/chapter/${chapter.id}`} className="pressable flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-border hover:ring-foreground/20">
      <BookCover subject={subject} alt={bi(subject.name)} className="w-[62px]" sizes="62px" priority />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] text-muted-foreground">{c.continue}</p>
        <p className="mt-0.5 truncate text-[1.05rem] font-semibold">
          {bi(subject.name)} · {fmt.num(chapter.number)}. {bi(chapter.name)}
        </p>
        <p className="truncate text-sm text-muted-foreground">{bi(topic.name)}</p>
        <div className="mt-2.5 flex items-center gap-3">
          <Meter value={answered / of} className="h-1.5 flex-1" barClassName={cn("bg-primary")} />
          <span className="num text-[12px] text-muted-foreground">{fill(c.continueProgress, { done: fmt.num(answered), total: fmt.num(of) })}</span>
        </div>
      </div>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden>
        <ArrowRight className="size-5" />
      </span>
    </ForwardLink>
  );
}

/** STK-01: five shared questions a day with bonus XP. */
export function DailyChallengeCard({ date, bonusXp, takenBy, closesAt }: { date: string; bonusXp: number; takenBy: number; closesAt: string }) {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  const doneOn = useProgress((s) => s.dailyChallengeDoneOn);
  const done = doneOn === date;
  return (
    <div className="relative overflow-hidden rounded-3xl bg-graphite p-5 text-background">
      <Emoji3D name="bullseye" size={88} className="absolute -top-2 -right-2 opacity-95" />
      <p className="text-[13px] opacity-70">{c.daily}</p>
      <p className="mt-1 max-w-[16rem] pr-16 text-[1.1rem] leading-snug font-semibold sm:pr-12">{fill(c.dailyBody, { xp: fmt.num(bonusXp) })}</p>
      <p className="num mt-2 text-[13px] opacity-70">
        {fill(c.dailyTaken, { n: fmt.num(takenBy) })} · <Countdown to={closesAt} />
      </p>
      {done ? (
        <p className="mt-4 text-sm font-medium text-marigold">{c.dailyDone}</p>
      ) : (
        <Button asChild size="xl" variant="marigold" className="mt-4">
          <ForwardLink href="/practice/daily">{c.dailyStart}</ForwardLink>
        </Button>
      )}
    </div>
  );
}

/** REV-02 entry point. */
export function ReviewCard({ count }: { count: number }) {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  return (
    <ForwardLink href="/review/today" className="pressable flex items-center gap-4 rounded-3xl bg-lagoon-soft p-4 text-lagoon-ink">
      <Emoji3D name="card-index-dividers" size={52} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{c.review}</p>
        <p className="text-sm opacity-90">{fill(c.reviewBody, { n: fmt.num(count) })}</p>
      </div>
      <ArrowRight className="size-5 shrink-0" aria-hidden />
    </ForwardLink>
  );
}

/** LIV-01 / LIV-03: the weekly national test when its lobby is open. */
export function LiveBanner({ exam, title }: { exam: LiveExam; title: string }) {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  return (
    <ForwardLink href={`/live/${exam.id}`} className="pressable flex items-center gap-3.5 rounded-3xl bg-coral-soft p-4 text-coral-ink ring-1 ring-coral/25">
      <span className="relative grid size-11 shrink-0 place-items-center rounded-2xl bg-coral text-white">
        <Radio className="size-5" aria-hidden />
        <span className="absolute -top-0.5 -right-0.5 size-3 animate-ping rounded-full bg-coral/60" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium">{c.liveSoon}</p>
        <p className="truncate font-semibold">{title}</p>
        <p className="num text-[13px] opacity-90">
          <Countdown to={exam.startsAt} /> · {fill(c.liveWaiting, { n: fmt.num(Math.round(exam.registered * 0.66)) })}
        </p>
      </div>
      <ArrowRight className="size-5 shrink-0" aria-hidden />
    </ForwardLink>
  );
}

/** AIC-01: the weekly note written from her own numbers. */
export function CoachCard({ headline, body, actions }: { headline: Bilingual; body: Bilingual; actions: { label: Bilingual; href: string }[] }) {
  const c = useCopy(todayCopy);
  const bi = useBi();
  return (
    <section className="rounded-3xl bg-paper p-5 ring-1 ring-paper-line">
      <div className="mb-3 flex items-center gap-2.5">
        <LogoMark className="size-8" />
        <div className="leading-tight">
          <p className="text-sm font-semibold">{c.coach}</p>
          <p className="text-[12px] text-muted-foreground">{c.coachFrom}</p>
        </div>
      </div>
      <p className="font-paper text-[1.1rem] leading-snug font-semibold">{bi(headline)}</p>
      <MathText text={bi(body)} as="p" className="mt-2 font-paper text-[15px] leading-relaxed text-foreground/80" />
      <div className="mt-4 flex flex-wrap gap-2">
        {actions.map((a, i) => (
          <Button key={a.href} asChild size="lg" variant={i === 0 ? "default" : "outline"} className="h-10 rounded-xl px-4">
            <ForwardLink href={a.href}>{bi(a.label)}</ForwardLink>
          </Button>
        ))}
      </div>
    </section>
  );
}

const QUICK: { href: string; art: string; title: keyof typeof todayCopy; sub: keyof typeof todayCopy }[] = [
  { href: "/practice/quick", art: "high-voltage", title: "quickPractice", sub: "quickPracticeSub" },
  { href: "/review/mistakes", art: "notebook", title: "mistakes", sub: "mistakesSub" },
  { href: "/practice/custom", art: "puzzle-piece", title: "custom", sub: "customSub" },
  { href: "/exam/new", art: "stopwatch", title: "modelTest", sub: "modelTestSub" },
  { href: "/tutor", art: "robot", title: "askAi", sub: "askAiSub" },
  { href: "/ask/photo", art: "camera-with-flash", title: "photo", sub: "photoSub" },
];

export function QuickActions() {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  const mistakes = useProgress((s) => Object.values(s.mistakes).filter((m) => !m.resolved).length);
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {QUICK.map((q) => (
        <li key={q.href}>
          <ForwardLink href={q.href} className="pressable flex h-full items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border hover:ring-foreground/20">
            <Emoji3D name={q.art} size={36} />
            <span className="min-w-0">
              <span className="block truncate text-[14.5px] font-semibold">{c[q.title]}</span>
              <span className="block truncate text-[12.5px] text-muted-foreground">{fill(c[q.sub], { n: fmt.num(mistakes) })}</span>
            </span>
          </ForwardLink>
        </li>
      ))}
    </ul>
  );
}

/** LGE-03 snippet. */
export function LeagueSnippet({ tier, rank, promote, endsAt }: { tier: string; rank: number; promote: number; endsAt: string }) {
  const now = useNow();
  const c = useCopy(todayCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const t = LEAGUE_TIERS.find((x) => x.id === tier)!;
  const days = Math.max(0, Math.ceil((Date.parse(endsAt) - now) / 86_400_000));
  return (
    <ForwardLink href="/leaderboard" className="pressable flex items-center gap-3.5 rounded-3xl bg-card p-4 ring-1 ring-border">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl" style={{ background: `color-mix(in srgb, ${t.color} 18%, transparent)` }}>
        <Emoji3D name="trophy" size={34} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{fill(c.league, { league: bi(t.name), rank: fmt.ordinal(rank) })}</span>
        <span className="block text-[13px] text-muted-foreground" suppressHydrationWarning>
          {fill(c.leagueSub, { n: fmt.num(promote), d: fmt.num(days) })}
        </span>
      </span>
      <ArrowRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </ForwardLink>
  );
}

/** PLN-01 countdowns in the side column. */
export function ExamCountdowns({ items }: { items: { id: string; label: Bilingual; date: string }[] }) {
  const now = useNow();
  const c = useCopy(todayCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  return (
    <ForwardLink href="/plan" className="block rounded-3xl bg-card p-4 ring-1 ring-border">
      <p className="mb-3 text-sm font-semibold">{c.exams}</p>
      <ul className="space-y-3">
        {items.map((e) => {
          const days = Math.max(0, Math.round((Date.parse(e.date) - now) / 86_400_000));
          return (
            <li key={e.id} className="flex items-baseline justify-between gap-3">
              <span className="text-[15px]">{bi(e.label)}</span>
              <span className="num text-sm font-semibold text-primary" suppressHydrationWarning>
                {fill(c.daysLeft, { n: fmt.num(days) })}
              </span>
            </li>
          );
        })}
      </ul>
    </ForwardLink>
  );
}
