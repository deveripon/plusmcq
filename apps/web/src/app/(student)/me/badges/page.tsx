import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { meCopy } from "@/features/me/copy";
import { BadgeGrid } from "@/features/me/badge-grid";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(meCopy)).badgesTitle };
}

export default async function BadgesPage() {
  const [c, badges] = await Promise.all([getCopy(meCopy), api.game.badges()]);
  return (
    <Screen>
      <PageHeader title={c.badgesTitle} subtitle={c.badgesSub} back="/me" backLabel={c.title} />
      <BadgeGrid badges={badges} />
    </Screen>
  );
}
