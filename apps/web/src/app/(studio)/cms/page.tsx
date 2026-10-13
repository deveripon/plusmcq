import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ForwardLink } from "@/components/shared/nav-link";
import { studioCopy } from "@/features/studio/copy";
import { StudioDashboard } from "@/features/studio/dashboard";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(studioCopy)).dashboard };
}

export default async function StudioHome() {
  const [c, review, stats, staff] = await Promise.all([getCopy(studioCopy), api.studio.reviewQueue(), api.studio.itemStats(), api.studio.staff()]);
  return (
    <Screen width="wide">
      <PageHeader
        title={c.dashboard}
        subtitle={c.dashboardSub}
        actions={
          <Button asChild size="lg" className="rounded-xl">
            <ForwardLink href="/cms/questions/new">{c.newQuestion}</ForwardLink>
          </Button>
        }
      />
      <StudioDashboard review={review} stats={stats} staff={staff} />
    </Screen>
  );
}
