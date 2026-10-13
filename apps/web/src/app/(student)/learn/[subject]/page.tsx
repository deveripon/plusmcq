import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { api } from "@/services";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { Screen } from "@/components/shared/screen";
import { BackLink, ForwardLink } from "@/components/shared/nav-link";
import { BookCover } from "@/components/media/book-cover";
import { Stat } from "@/components/shared/stat";
import { Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { learnCopy } from "@/features/learn/copy";
import { ChapterList } from "@/features/learn/chapter-list";

type Props = PageProps<"/learn/[subject]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { subject } = await props.params;
  const s = await api.catalog.subject(subject);
  const bi = await getBi();
  return { title: s ? bi(s.name) : undefined };
}

export default async function SubjectPage(props: Props) {
  const { subject: slug } = await props.params;
  const subject = await api.catalog.subject(slug);
  if (!subject) notFound();
  const [c, bi, fmt, chapters, progress] = await Promise.all([getCopy(learnCopy), getBi(), getFormat(), api.catalog.chapters(subject.id), api.progress.chapterProgress(subject.id)]);
  const answered = progress.reduce((s, p) => s + p.answered, 0);
  const correct = progress.reduce((s, p) => s + p.correct, 0);
  const topics = progress.reduce((s, p) => s + p.topicsTotal, 0);
  const mastered = progress.reduce((s, p) => s + p.topicsMastered, 0);
  const next = progress.find((p) => p.level !== "mastered") ?? progress[0];

  return (
    <Screen>
      <div className="pt-3 sm:pt-6">
        <BackLink href="/learn" className="-ml-2 mb-3 inline-flex h-9 items-center gap-0.5 rounded-lg pr-2 pl-1 text-[15px] font-medium text-primary">
          <ChevronLeft className="size-5" aria-hidden />
          {c.allSubjects}
        </BackLink>
        <div className="flex items-end gap-5">
          <BookCover subject={subject} alt={bi(subject.name)} className="w-[96px] sm:w-[120px]" sizes="120px" priority />
          <div className="min-w-0 pb-1">
            <h1 className="display-tight text-[1.7rem] leading-tight font-semibold sm:text-[2rem]">{bi(subject.name)}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{fill(c.chapterCount, { n: fmt.num(chapters.length), q: fmt.num(answered) })}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-4 border-y py-4">
          <Stat value={answered ? fmt.pct(correct / answered) : "—"} label={c.accuracy} />
          <Stat value={`${fmt.num(mastered)}/${fmt.num(topics)}`} label={c.topics} />
          <Stat value={fmt.num(answered)} label={c.answeredLabel} />
        </div>
        {next && (
          <Button asChild size="xl" className="mt-4 w-full sm:w-auto">
            <ForwardLink href={`/practice/chapter/${next.chapterId}`}>
              {c.practiseChapter}: {fmt.num(chapters.find((ch) => ch.id === next.chapterId)?.number ?? 1)}
            </ForwardLink>
          </Button>
        )}
      </div>
      <Section title={c.chapters}>
        <ChapterList subjectSlug={subject.slug} chapters={chapters} progress={progress} />
      </Section>
    </Screen>
  );
}
