import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { battleCopy } from "@/features/play/copy";
import { BattleInvite } from "@/features/play/battle-invite";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(battleCopy)).inviteTitle };
}

export default async function BattleInvitePage() {
  const c = await getCopy(battleCopy);
  return (
    <Screen width="narrow">
      <PageHeader title={c.inviteTitle} subtitle={c.inviteSub} back="/battle" backLabel={c.title} />
      <BattleInvite />
    </Screen>
  );
}
