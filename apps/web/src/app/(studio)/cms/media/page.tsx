import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { studioCopy } from "@/features/studio/copy";
import { MediaView } from "@/features/studio/media-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(studioCopy)).mediaTitle };
}

export default async function MediaPage() {
  const [c, media] = await Promise.all([getCopy(studioCopy), api.studio.media()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.mediaTitle} subtitle={c.mediaSub} />
      <MediaView media={media} />
    </Screen>
  );
}
