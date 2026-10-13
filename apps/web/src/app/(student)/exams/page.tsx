import type { Metadata } from "next";
import { Building2, ChevronRight, Radio, ScrollText, SlidersHorizontal } from "lucide-react";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { BookCover } from "@/components/media/book-cover";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Pill } from "@/components/shared/pill";
import { examCopy } from "@/features/exam/copy";
import { LiveNextCard } from "@/features/live/live-next-card";
import { subjectById } from "@/data/subjects";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(examCopy)).hubTitle };
}

export default async function ExamsHub() {
  const [c, bi, fmt, models, finals, lives, history] = await Promise.all([getCopy(examCopy), getBi(), getFormat(), api.exams.modelTests(), api.exams.finalTests(), api.exams.liveExams(), api.exams.history()]);
  const next = lives.find((l) => l.status === "lobby") ?? lives.find((l) => l.status === "upcoming");
  return (
    <Screen width="wide">
      <PageHeader title={c.hubTitle} subtitle={c.hubSubtitle} />
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="min-w-0">
          {next ? <LiveNextCard exam={next} /> : <p className="rounded-3xl bg-card p-5 text-[15px] text-muted-foreground ring-1 ring-border">{c.noLive}</p>}
          {/* The way into the live calendar on phones, where the side menu isn't shown. */}
          <ListGroup className="mt-3">
            <ListRow href="/live" leading={<IconTile className="bg-coral-soft text-coral-ink"><Radio /></IconTile>} title={c.liveRow} subtitle={c.liveRowSub} />
          </ListGroup>

          <Section title={c.modelTests}>
            <ul className="grid gap-3 sm:grid-cols-3">
              {models.map((m) => {
                const s = subjectById.get(m.subjectIds[0])!;
                return (
                  <li key={m.id}>
                    <ForwardLink href={`/exam/${m.id}`} className="pressable flex h-full gap-3 rounded-2xl bg-card p-3 ring-1 ring-border hover:ring-foreground/20 sm:flex-col">
                      <BookCover subject={s} alt={bi(s.name)} className="w-14 sm:w-16" sizes="64px" />
                      <span className="min-w-0">
                        <span className="block font-semibold leading-snug">{bi(m.title)}</span>
                        <span className="block text-[13px] text-muted-foreground">{bi(m.blurb)}</span>
                        <span className="num mt-1.5 block text-[12px] text-muted-foreground">
                          {fill(c.questions, { n: fmt.num(m.questionIds.length) })} · {fill(c.minutes, { n: fmt.num(m.minutes) })}
                        </span>
                      </span>
                    </ForwardLink>
                  </li>
                );
              })}
            </ul>
          </Section>

          <Section title={c.finalTests} description={c.finalTestsSub}>
            <ul className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-6 sm:px-0">
              {finals.map((f) => (
                <li key={f.id} className="shrink-0">
                  <ForwardLink href={`/exam/${f.id}`} className="pressable flex w-24 flex-col items-center rounded-2xl bg-card py-4 ring-1 ring-border hover:ring-foreground/20 sm:w-auto">
                    <span className="num display-tight text-3xl font-semibold">{fmt.num(f.set)}</span>
                    <span className="text-[12px] text-muted-foreground">{fill(c.minutes, { n: fmt.num(f.minutes) })}</span>
                  </ForwardLink>
                </li>
              ))}
            </ul>
          </Section>

          <Section title={c.archives}>
            <ListGroup>
              <ListRow href="/exam/new" leading={<IconTile className="bg-brand-soft text-brand-ink"><SlidersHorizontal /></IconTile>} title={c.build} subtitle={c.buildSub} />
              <ListRow href="/boards" leading={<IconTile className="bg-lagoon-soft text-lagoon-ink"><ScrollText /></IconTile>} title={c.boards} subtitle={c.boardsSub} />
              <ListRow href="/schools" leading={<IconTile className="bg-rose-soft text-rose-ink"><Building2 /></IconTile>} title={c.schools} subtitle={c.schoolsSub} />
            </ListGroup>
          </Section>
        </div>

        <aside className="lg:pt-4">
          <Section title={c.history}>
            <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
              {history.map((h) => (
                <li key={h.exam.id}>
                  <ForwardLink href={h.exam.kind === "live" ? `/live/${h.exam.id}/result` : `/exam/${h.exam.id}/result`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50">
                    <Emoji3D name={h.exam.kind === "live" ? "satellite-antenna" : "memo"} size={32} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14.5px] font-medium">{bi(h.exam.title)}</span>
                      <span className="num block text-[12.5px] text-muted-foreground">{fmt.date(h.at, { day: "numeric", month: "short" })}</span>
                    </span>
                    <span className="text-right">
                      <span className="num block font-semibold">{fill(c.score, { s: fmt.num(h.result.score), t: fmt.num(h.result.total) })}</span>
                      {h.result.predictedGrade && <Pill tone={h.result.predictedGrade.startsWith("A") ? "brand" : "marigold"}>{h.result.predictedGrade}</Pill>}
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground/60" aria-hidden />
                  </ForwardLink>
                </li>
              ))}
            </ul>
          </Section>
        </aside>
      </div>
    </Screen>
  );
}
