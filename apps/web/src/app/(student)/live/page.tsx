import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { BookCover } from "@/components/media/book-cover";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Pill } from "@/components/shared/pill";
import { liveCopy } from "@/features/live/copy";
import { LiveNextCard } from "@/features/live/live-next-card";
import { LIVE_ROUTINE, routineFor } from "@/data/exams";
import { RoutineList } from "@/features/live/routine-list";
import { subjectById } from "@/data/subjects";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(liveCopy)).title };
}

/** LIV-01…04 and LIV-06: the routine, the next live test and the scholarship model tests. */
export default async function LivePage() {
  const [c, bi, fmt, lives, history, me] = await Promise.all([getCopy(liveCopy), getBi(), getFormat(), api.exams.liveExams(), api.exams.history(), api.account.me()]);
  // The demo class has its published routine; other classes take their MCQ subjects in turn.
  const subjects = (await api.catalog.subjectsFor(me.classLevel, me.group)).filter((s) => s.mcqMarks > 0);
  const raw = me.classLevel === 9 || me.classLevel === 10 ? LIVE_ROUTINE : routineFor(subjects.map((s) => s.id), me.classLevel >= 11 ? "20:30" : "10:00");
  const weekly = lives.find((l) => l.kind === "live" && l.status === "upcoming");
  const routine = raw.map((r, i) => {
    const s = subjectById.get(r.subjectId)!;
    // The first row is this week's test, so registering there and on the card is the same thing.
    const id = i === 0 && weekly ? weekly.id : `routine-${me.classLevel}-${r.date.slice(0, 10)}`;
    return { id, date: r.date, subject: s.name, title: { bn: `সাপ্তাহিক মডেল টেস্ট — ${s.name.bn}`, en: `Weekly model test — ${s.name.en}` } };
  });
  const next = lives.find((l) => l.status === "lobby") ?? lives.find((l) => l.status === "upcoming" && l.kind === "live");
  const scholarships = lives.filter((l) => l.kind === "scholarship");
  const past = lives.filter((l) => l.status === "published");
  return (
    <Screen width="wide">
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <div className="min-w-0">
          {next && <LiveNextCard exam={next} />}
          <Section title={c.archive} description={c.archiveSub}>
            <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
              {past.map((e) => {
                const mine = history.find((h) => h.exam.id === e.id);
                const s = subjectById.get(e.subjectIds[0])!;
                return (
                  <li key={e.id}>
                    <ForwardLink href={`/live/${e.id}`} className="flex items-center gap-3.5 px-4 py-3 hover:bg-muted/50">
                      <BookCover subject={s} alt="" className="w-10" sizes="40px" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium">{bi(e.title)}</span>
                        <span className="num block text-[12.5px] text-muted-foreground">
                          {fmt.date(e.startsAt, { day: "numeric", month: "long" })} · {fill(c.registered, { n: fmt.compact(e.registered) })}
                        </span>
                      </span>
                      {mine?.result.rank ? <Pill tone="brand">#{fmt.num(mine.result.rank.national)}</Pill> : <Pill>{c.notSat}</Pill>}
                      <ChevronRight className="size-4 text-muted-foreground/60" aria-hidden />
                    </ForwardLink>
                  </li>
                );
              })}
            </ul>
          </Section>
        </div>
        <aside>
          <Section title={c.routine} description={c.routineSub}>
            <RoutineList rows={routine} />
          </Section>
          {scholarships.length > 0 && (
          <Section title={c.scholarships} description={c.scholarshipsSub}>
            <ul className="space-y-2.5">
              {scholarships.map((e) => (
                <li key={e.id}>
                  <ForwardLink href={`/live/${e.id}`} className="flex items-center gap-3 rounded-2xl bg-card p-3.5 ring-1 ring-border hover:ring-foreground/20">
                    <Emoji3D name="graduation-cap" size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14.5px] leading-snug font-medium">{bi(e.title)}</span>
                      <span className="num block text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                        {fmt.date(e.startsAt, { weekday: "short", day: "numeric", month: "short" })} · {fmt.time(e.startsAt)}
                      </span>
                    </span>
                  </ForwardLink>
                </li>
              ))}
            </ul>
          </Section>
          )}
        </aside>
      </div>
    </Screen>
  );
}
