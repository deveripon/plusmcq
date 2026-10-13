import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { boardCopy, playCopy } from "@/features/play/copy";
import { LeaderboardView } from "@/features/play/leaderboard-view";
import { WEEKLY_TOP3 } from "@/data/progress";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(boardCopy)).title };
}

export default async function LeaderboardPage() {
  const [c, pc, league, cls, district, school, friends] = await Promise.all([getCopy(boardCopy), getCopy(playCopy), api.game.league(), api.game.leaderboard("class"), api.game.leaderboard("district"), api.game.leaderboard("school"), api.game.leaderboard("friends")]);
  return (
    <Screen>
      <PageHeader title={c.title} subtitle={c.subtitle} back="/play" backLabel={pc.title} />
      <LeaderboardView league={league} boards={{ class: cls, district, school, friends }} top3={WEEKLY_TOP3} />
    </Screen>
  );
}
