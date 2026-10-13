import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { studioCopy } from "@/features/studio/copy";
import { ImportView } from "@/features/studio/import-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(studioCopy)).importTitle };
}

export default async function ImportPage() {
  const [c, jobs] = await Promise.all([getCopy(studioCopy), api.studio.imports()]);
  const issues = Object.fromEntries(await Promise.all(jobs.map(async (j) => [j.id, await api.studio.importIssues(j.id)] as const)));
  return (
    <Screen width="wide">
      <PageHeader title={c.importTitle} subtitle={c.importSub} />
      <ImportView jobs={jobs} issues={issues} />
    </Screen>
  );
}
