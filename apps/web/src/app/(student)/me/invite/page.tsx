import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { accountCopy } from "@/features/me/account-copy";
import { InviteView } from "@/features/me/invite-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(accountCopy)).inviteTitle };
}

export default async function InvitePage() {
  const c = await getCopy(accountCopy);
  return (
    <Screen width="narrow">
      <PageHeader title={c.inviteTitle} subtitle={c.inviteSub} back="/me" backLabel={c.me} />
      <InviteView />
    </Screen>
  );
}
