import type { Metadata } from "next";
import { api } from "@/services";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { classLabel, dhakaHour, GROUP_LABEL, VERSION_LABEL } from "@/lib/labels";
import { Screen } from "@/components/shared/screen";
import { Section } from "@/components/shared/section";
import { todayCopy } from "@/features/today/copy";
import { StreakCard } from "@/features/today/streak-card";
import { CoachCard, ContinueCard, DailyChallengeCard, ExamCountdowns, LeagueSnippet, LiveBanner, QuickActions, ReviewCard } from "@/features/today/today-cards";
import { COACH, DAILY_CHALLENGE, EXAM_TARGETS, REVIEW_DUE } from "@/data/progress";
import { SEASON_EVENTS } from "@/data/game";
import { EventMini } from "@/features/play/event-mini";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getCopy(todayCopy);
  return { title: c.target };
}

export default async function TodayPage() {
  const [c, bi, me, streak, cont, lives, league] = await Promise.all([
    getCopy(todayCopy),
    getBi(),
    api.account.me(),
    api.progress.streak(),
    api.progress.continueWhere(),
    api.exams.liveExams(),
    api.game.league(),
  ]);
  const [chapter, topic] = await Promise.all([api.catalog.chapter(cont.chapterId), api.catalog.topic(cont.topicId)]);
  const subject = chapter ? await api.catalog.subject(chapter.subjectId) : undefined;
  const lobby = lives.find((l) => l.status === "lobby");
  const hour = dhakaHour();
  const greeting = hour < 5 ? c.night : hour < 12 ? c.morning : hour < 17 ? c.afternoon : hour < 23 ? c.evening : c.night;
  const you = league.members.find((m) => m.isYou);

  return (
    <Screen width="wide">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
        <div className="min-w-0">
          <header className="pt-3 pb-5 sm:pt-6">
            <h1 className="display-tight text-[1.75rem] leading-tight font-semibold sm:text-[2rem]">
              {greeting}, {me.displayName}
            </h1>
            <p className="mt-1 text-[15px] text-muted-foreground">
              {fill(c.classLine, { cls: bi(classLabel(me.classLevel)), group: bi(GROUP_LABEL[me.group]), version: bi(VERSION_LABEL[me.version]) })}
            </p>
          </header>

          <div className="space-y-3">
            {lobby && <LiveBanner exam={lobby} title={bi(lobby.title)} />}
            <StreakCard history={streak.history} />
            {subject && chapter && topic && <ContinueCard subject={subject} chapter={chapter} topic={topic} answered={cont.answered} of={cont.of} />}
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <DailyChallengeCard date={DAILY_CHALLENGE.date} bonusXp={DAILY_CHALLENGE.bonusXp} takenBy={DAILY_CHALLENGE.takenBy} closesAt={DAILY_CHALLENGE.closesAt} />
            <ReviewCard count={REVIEW_DUE.length} />
          </div>

          <Section title={c.quick}>
            <QuickActions />
          </Section>

          <div className="lg:hidden">
            <CoachCard headline={COACH.headline} body={COACH.body} actions={COACH.actions} />
            <div className="mt-3 space-y-3">
              {you && <LeagueSnippet tier={league.tier} rank={you.rank} promote={league.promote} endsAt={league.weekEndsAt} />}
            </div>
          </div>
        </div>

        <aside className="hidden space-y-3 pt-6 lg:block">
          <CoachCard headline={COACH.headline} body={COACH.body} actions={COACH.actions} />
          {you && <LeagueSnippet tier={league.tier} rank={you.rank} promote={league.promote} endsAt={league.weekEndsAt} />}
          <ExamCountdowns items={EXAM_TARGETS} />
          <EventMini event={SEASON_EVENTS[1]} />
        </aside>
      </div>
    </Screen>
  );
}
