import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { meCopy } from "@/features/me/copy";
import { MeView } from "@/features/me/me-view";
import { schoolById } from "@/data/people";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(meCopy)).title };
}

export default async function MePage() {
  const [me, badges, mastery] = await Promise.all([api.account.me(), api.game.badges(), api.progress.mastery()]);
  const answered = mastery.reduce((s, m) => s + m.answered, 0);
  const correct = mastery.reduce((s, m) => s + m.correct, 0);
  return (
    <Screen>
      <MeView school={me.schoolId ? schoolById.get(me.schoolId) : undefined} badges={badges} answered={answered} accuracy={answered ? correct / answered : 0} joinedAt={me.joinedAt} />
    </Screen>
  );
}
