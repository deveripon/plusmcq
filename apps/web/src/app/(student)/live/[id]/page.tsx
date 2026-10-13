import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { ForwardLink } from "@/components/shared/nav-link";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { liveCopy } from "@/features/live/copy";
import { Lobby } from "@/features/live/lobby";
import { LiveNextCard } from "@/features/live/live-next-card";

type Props = PageProps<"/live/[id]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id } = await props.params;
  const [exam, bi] = await Promise.all([api.exams.live(id), getBi()]);
  return { title: exam ? bi(exam.title) : undefined };
}

/** LIV-05: a finished live test stays open to practise as a normal paper. */
export default async function LiveExamPage(props: Props) {
  const { id } = await props.params;
  const exam = await api.exams.live(id);
  if (!exam) notFound();
  const [c, bi, fmt] = await Promise.all([getCopy(liveCopy), getBi(), getFormat()]);

  if (exam.status === "published") {
    return (
      <Screen width="narrow">
        <PageHeader title={bi(exam.title)} back="/live" backLabel={c.title} />
        <div className="rounded-3xl bg-card p-6 text-center ring-1 ring-border">
          <Emoji3D name="bar-chart" size={72} className="mx-auto" />
          <p className="mt-3 text-lg font-semibold">{c.published}</p>
          <p className="num text-sm text-muted-foreground">{fill(c.meritSub, { n: fmt.num(Math.round(exam.registered * 0.93)) })}</p>
          <div className="mt-5 grid gap-2">
            <Button asChild size="xl">
              <ForwardLink href={`/live/${exam.id}/result`}>{c.seeResults}</ForwardLink>
            </Button>
            <Button asChild size="xl" variant="secondary">
              <ForwardLink href={`/exam/${exam.id}`}>{c.practisePaper}</ForwardLink>
            </Button>
          </div>
        </div>
      </Screen>
    );
  }

  if (exam.status === "upcoming") {
    return (
      <Screen width="narrow">
        <PageHeader title={c.lobby} back="/live" backLabel={c.title} />
        <LiveNextCard exam={exam} />
      </Screen>
    );
  }

  return (
    <Screen width="narrow">
      <PageHeader title={c.lobby} back="/live" backLabel={c.title} />
      <Lobby exam={exam} />
    </Screen>
  );
}
