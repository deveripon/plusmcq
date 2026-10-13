import type { Metadata } from "next";
import { api } from "@/services";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { classLabel, dhakaHour, GOAL_LABEL, GROUP_LABEL, VERSION_LABEL } from "@/lib/labels";
import { Screen } from "@/components/shared/screen";
import { Section } from "@/components/shared/section";
import { todayCopy } from "@/features/today/copy";
import { StreakCard } from "@/features/today/streak-card";
import { CoachCard, ContinueCard, DailyChallengeCard, DeletionBanner, ExamCountdowns, HomeworkCard, LeagueSnippet, LiveBanner, NextLiveCard, QuickActions, RenewalBanner, ReviewCard, ThisWeekCard } from "@/features/today/today-cards";
import { DAILY_CHALLENGE, EXAM_TARGETS } from "@/data/progress";
import { SEASON_EVENTS } from "@/data/game";
import { EventMini } from "@/features/play/event-mini";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getCopy(todayCopy);
  return { title: c.target };
}

export default async function TodayPage() {
  const [c, bi, me, session, cont, lives, league, homework] = await Promise.all([
    getCopy(todayCopy),
    getBi(),
    api.account.me(),
    api.account.session(),
    api.progress.continueWhere(),
    api.exams.liveExams(),
    api.game.league(),
    api.progress.homework(),
  ]);
  const [chapter, topic, subjects] = await Promise.all([api.catalog.chapter(cont.chapterId), api.catalog.topic(cont.topicId), api.catalog.subjectsFor(me.classLevel, me.group)]);
  const subject = chapter ? await api.catalog.subject(chapter.subjectId) : undefined;
  const lobby = lives.find((l) => l.status === "lobby");
  const upcoming = lobby ? undefined : lives.filter((l) => l.status === "upcoming").sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const hour = dhakaHour();
  const greeting = hour < 5 ? c.night : hour < 12 ? c.morning : hour < 17 ? c.afternoon : hour < 23 ? c.evening : c.night;
  const you = league.members.find((m) => m.isYou);
  // Countdowns follow the exam the student gave at sign-up; the demo student also has her school calendar.
  const targets = session.fresh ? (me.examDate ? [{ id: "goal", label: GOAL_LABEL[me.goal], date: me.examDate }] : []) : EXAM_TARGETS;
  const planExam = [...targets].sort((a, b) => a.date.localeCompare(b.date))[0]?.date;
  const subjectIds = subjects.map((s) => s.id);

  return (
    <Screen width="wide">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
        <div className="min-w-0">
          <header className="pt-3 pb-5 sm:pt-6">
            <h1 className="display-tight text-[1.75rem] leading-tight font-semibold sm:text-[2rem]">
              {greeting}, {me.displayName}
            </h1>
            <p className="mt-1 text-[15px] text-muted-foreground">
              {me.classLevel >= 9
                ? fill(c.classLine, { cls: bi(classLabel(me.classLevel)), group: bi(GROUP_LABEL[me.group]), version: bi(VERSION_LABEL[me.version]) })
                : `${bi(classLabel(me.classLevel))} · ${bi(VERSION_LABEL[me.version])}`}
            </p>
          </header>

          <div className="space-y-3">
            <DeletionBanner />
            <RenewalBanner />
            {lobby && <LiveBanner exam={lobby} title={bi(lobby.title)} />}
            {upcoming && <NextLiveCard exam={upcoming} title={bi(upcoming.title)} />}
            <StreakCard />
            {subject && chapter && topic && <ContinueCard subject={subject} chapter={chapter} topic={topic} answered={cont.answered} of={cont.of} />}
            <HomeworkCard items={homework} />
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <DailyChallengeCard bonusXp={DAILY_CHALLENGE.bonusXp} takenBy={DAILY_CHALLENGE.takenBy} closesAt={DAILY_CHALLENGE.closesAt} />
            <ReviewCard />
          </div>

          <Section title={c.quick}>
            <QuickActions />
          </Section>

          <div className="space-y-3 lg:hidden">
            <CoachCard />
            <ThisWeekCard subjectIds={subjectIds} examDate={planExam} />
            {you && <LeagueSnippet tier={league.tier} rank={you.rank} promote={league.promote} endsAt={league.weekEndsAt} />}
          </div>
        </div>

        <aside className="hidden space-y-3 pt-6 lg:block">
          <CoachCard />
          <ThisWeekCard subjectIds={subjectIds} examDate={planExam} />
          {you && <LeagueSnippet tier={league.tier} rank={you.rank} promote={league.promote} endsAt={league.weekEndsAt} />}
          {targets.length > 0 && <ExamCountdowns items={targets} />}
          <EventMini event={SEASON_EVENTS[1]} />
        </aside>
      </div>
    </Screen>
  );
}
