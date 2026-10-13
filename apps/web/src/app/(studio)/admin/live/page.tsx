import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { adminCopy } from "@/features/admin/copy";
import { LiveControl } from "@/features/admin/live-control";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(adminCopy)).liveTitle };
}

export default async function AdminLivePage() {
  const [c, live] = await Promise.all([getCopy(adminCopy), api.exams.liveExams()]);
  const running = live.find((e) => e.status === "lobby" || e.status === "running") ?? live[0];
  if (!running) notFound();
  const [control, flags] = await Promise.all([api.admin.liveControl(running.id), api.admin.liveFlags(running.id)]);
  return (
    <Screen width="wide">
      <PageHeader title={c.liveTitle} subtitle={c.liveSub} />
      <LiveControl exam={running} control={control} flags={flags} upcoming={live.filter((e) => e.status === "upcoming")} />
    </Screen>
  );
}
