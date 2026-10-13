import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { api } from "@/services";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { Screen } from "@/components/shared/screen";
import { Section } from "@/components/shared/section";
import { BackLink, ForwardLink } from "@/components/shared/nav-link";
import { Formula, MathText } from "@/components/shared/math-text";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Button } from "@/components/ui/button";
import { learnCopy } from "@/features/learn/copy";
import { TopicList } from "@/features/learn/topic-list";
import { DownloadButton } from "@/features/learn/download-button";
import { masteryByTopic } from "@/data/progress";

type Props = PageProps<"/learn/[subject]/[chapter]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { chapter } = await props.params;
  const ch = await api.catalog.chapter(chapter);
  const bi = await getBi();
  return { title: ch ? bi(ch.name) : undefined };
}

export default async function ChapterPage(props: Props) {
  const { subject: slug, chapter: chapterId } = await props.params;
  const [subject, chapter] = await Promise.all([api.catalog.subject(slug), api.catalog.chapter(chapterId)]);
  if (!subject || !chapter) notFound();
  const [c, bi, fmt, topics, summary, concepts, progress] = await Promise.all([
    getCopy(learnCopy),
    getBi(),
    getFormat(),
    api.catalog.topics(chapter.id),
    api.catalog.chapterSummary(chapter.id),
    api.catalog.concepts(),
    api.progress.chapterProgress(subject.id),
  ]);
  const p = progress.find((x) => x.chapterId === chapter.id);
  const mastery = Object.fromEntries(topics.map((t) => [t.id, masteryByTopic.get(t.id)!]).filter(([, m]) => m));
  const conceptMap = Object.fromEntries(concepts.filter((cc) => topics.some((t) => t.conceptCardId === cc.id)).map((cc) => [cc.id, cc]));

  return (
    <Screen>
      <div className="pt-3 sm:pt-6">
        <BackLink href={`/learn/${subject.slug}`} className="-ml-2 mb-2 inline-flex h-9 items-center gap-0.5 rounded-lg pr-2 pl-1 text-[15px] font-medium text-primary">
          <ChevronLeft className="size-5" aria-hidden />
          {bi(subject.name)}
        </BackLink>
        <p className="num text-sm font-medium text-muted-foreground">
          {c.chapters} {fmt.num(chapter.number)}
        </p>
        <h1 className="display-tight text-[1.8rem] leading-tight font-semibold sm:text-[2.1rem]">{bi(chapter.name)}</h1>
        {p && <p className="num mt-1 text-sm text-muted-foreground">{fill(c.mastered, { n: fmt.num(p.topicsMastered), t: fmt.num(p.topicsTotal) })}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild size="xl" className="flex-1 sm:flex-none">
            <ForwardLink href={`/practice/chapter/${chapter.id}`}>{c.practiseChapter}</ForwardLink>
          </Button>
          <DownloadButton chapterId={chapter.id} />
        </div>
      </div>

      {summary && (
        <Section title={c.summary}>
          <div className="rounded-3xl bg-paper p-5 ring-1 ring-paper-line">
            <ul className="space-y-2.5 font-paper text-[1.02rem] leading-relaxed">
              {summary.points.map((pt, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                  <MathText text={bi(pt)} />
                </li>
              ))}
            </ul>
            {summary.formulas.length > 0 && (
              <>
                <p className="mt-5 mb-2 text-[13px] font-semibold text-muted-foreground">{c.formulas}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {summary.formulas.map((f) => (
                    <div key={f} className="rounded-xl bg-card px-3 py-1 ring-1 ring-border">
                      <Formula tex={f} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </Section>
      )}

      <Section title={c.topics} description={c.topicsNote}>
        <TopicList topics={topics} mastery={mastery} concepts={conceptMap} />
      </Section>

      <Section>
        <ForwardLink href={`/play/boss/${chapter.id}`} className="pressable flex items-center gap-4 rounded-3xl bg-graphite p-5 text-background">
          <Emoji3D name="dragon" size={64} />
          <span className="min-w-0 flex-1">
            <span className="block text-[1.1rem] font-semibold">{c.boss}</span>
            <span className="block text-sm opacity-75">{c.bossSub}</span>
          </span>
        </ForwardLink>
      </Section>
    </Screen>
  );
}
