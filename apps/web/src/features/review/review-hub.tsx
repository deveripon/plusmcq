"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ForwardLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useProgress } from "@/stores/progress-store";
import { cn } from "@/lib/utils";
import { reviewCopy } from "./copy";

/** REV-02…05: the review hub with the week's schedule. */
export function ReviewHub({ dueCount, upcoming, examDate }: { dueCount: number; upcoming: { date: string; count: number }[]; examDate: string }) {
  const c = useCopy(reviewCopy);
  const { fmt, locale } = usePrefs();
  const mistakes = useProgress((s) => s.mistakes);
  const open = Object.values(mistakes).filter((m) => !m.resolved).length;
  const fixed = Object.values(mistakes).length - open;
  const [beforeExam, setBeforeExam] = useState(false);
  const days = [{ date: new Date().toISOString().slice(0, 10), count: dueCount }, ...upcoming.slice(0, 6)];
  const max = Math.max(...days.map((d) => d.count));
  const wd = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { weekday: "short", timeZone: "Asia/Dhaka" });

  return (
    <>
      <section className="rounded-3xl bg-lagoon-soft p-5 text-lagoon-ink">
        <div className="flex items-start gap-4">
          <Emoji3D name="card-index-dividers" size={64} />
          <div className="min-w-0 flex-1">
            <h2 className="text-[1.25rem] font-semibold">{c.today}</h2>
            <p className="num text-[15px] opacity-90">{fill(c.todaySub, { n: fmt.num(dueCount), m: fmt.num(Math.ceil(dueCount * 0.45)) })}</p>
          </div>
        </div>
        <div className="mt-5 flex h-24 items-end gap-2" aria-label={c.upcoming}>
          {days.map((d, i) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="num text-[11px] font-semibold">{fmt.num(d.count)}</span>
              <span className={cn("w-full rounded-md", i === 0 ? "bg-lagoon" : "bg-lagoon/30")} style={{ height: `${Math.max(8, (d.count / max) * 56)}px` }} />
              <span className="text-[11px] opacity-90">{wd.format(new Date(`${d.date}T06:00:00Z`))}</span>
            </div>
          ))}
        </div>
        <Button asChild size="xl" className="mt-5 w-full bg-lagoon text-white hover:bg-lagoon/90">
          <ForwardLink href="/practice/review">{c.start}</ForwardLink>
        </Button>
      </section>

      <label className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
        <span className="min-w-0">
          <span className="block font-semibold">{c.beforeExam}</span>
          <span className="block text-[13px] text-muted-foreground">{beforeExam ? fill(c.beforeExamOn, { date: fmt.date(examDate, { day: "numeric", month: "long" }) }) : c.beforeExamSub}</span>
        </span>
        <Switch checked={beforeExam} onCheckedChange={setBeforeExam} />
      </label>

      <Section>
        <div className="grid gap-3 sm:grid-cols-2">
          <ForwardLink href="/review/mistakes" className="pressable flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-border">
            <Emoji3D name="notebook" size={48} />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{c.mistakes}</span>
              <span className="num block text-[13px] text-muted-foreground">{fill(c.mistakesSub, { n: fmt.num(open), r: fmt.num(fixed) })}</span>
            </span>
            <ArrowRight className="size-5 text-muted-foreground" aria-hidden />
          </ForwardLink>
          <ForwardLink href="/review/flashcards" className="pressable flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-border">
            <Emoji3D name="bookmark-tabs" size={48} />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{c.flashcards}</span>
              <span className="block text-[13px] text-muted-foreground">{c.flashcardsSub}</span>
            </span>
            <ArrowRight className="size-5 text-muted-foreground" aria-hidden />
          </ForwardLink>
        </div>
      </Section>

      <Section title={c.how}>
        <p className="text-[15px] leading-relaxed text-muted-foreground">{c.howBody}</p>
      </Section>
    </>
  );
}
