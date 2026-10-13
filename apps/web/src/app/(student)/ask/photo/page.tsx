import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { photoCopy } from "@/features/photo/copy";
import { PhotoDoubt } from "@/features/photo/photo-doubt";
import { ParentGate } from "@/features/shell/parent-gate";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(photoCopy)).title };
}

export default async function PhotoDoubtPage() {
  const c = await getCopy(photoCopy);
  return (
    <Screen width="narrow">
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <ParentGate feature="photo" back="/today">
        <PhotoDoubt />
      </ParentGate>
    </Screen>
  );
}
