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
  const [me, badges, session] = await Promise.all([api.account.me(), api.game.badges(), api.account.session()]);
  return (
    <Screen>
      <MeView school={me.schoolId ? schoolById.get(me.schoolId) : undefined} badges={badges} joinedAt={me.joinedAt} studentId={session.kind === "new" ? `${me.id}:${session.createdAt}` : me.id} certificates={!session.fresh} />
    </Screen>
  );
}
