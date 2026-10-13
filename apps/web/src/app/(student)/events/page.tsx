import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { eventCopy, playCopy } from "@/features/play/copy";
import { EventsView } from "@/features/play/events-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(eventCopy)).title };
}

export default async function EventsPage() {
  const [c, pc, events] = await Promise.all([getCopy(eventCopy), getCopy(playCopy), api.game.events()]);
  return (
    <Screen>
      <PageHeader title={c.title} subtitle={c.subtitle} back="/play" backLabel={pc.title} />
      <EventsView events={events} />
    </Screen>
  );
}
