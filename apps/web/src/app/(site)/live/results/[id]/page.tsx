import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { api } from "@/services";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { Button } from "@/components/ui/button";
import { TabLink } from "@/components/shared/nav-link";
import { liveCopy } from "@/features/live/copy";
import { siteCopy } from "@/features/site/copy";
import { MeritTable } from "@/features/live/merit-table";

type Props = PageProps<"/live/results/[id]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id } = await props.params;
  const [exam, bi, c] = await Promise.all([api.exams.live(id), getBi(), getCopy(liveCopy)]);
  return exam ? { title: `${c.merit} — ${bi(exam.title)}` } : {};
}

/** SEO-03: the public merit list. Students who opted out are never listed. */
export default async function PublicMeritPage(props: Props) {
  const { id } = await props.params;
  const exam = await api.exams.live(id);
  if (!exam || exam.status !== "published") notFound();
  const [c, sc, bi, fmt, merit] = await Promise.all([getCopy(liveCopy), getCopy(siteCopy), getBi(), getFormat(), api.exams.merit(id)]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-[13px] font-medium text-primary">{c.merit}</p>
      <h1 className="display-tight mt-1 text-[2rem] leading-tight font-semibold">{bi(exam.title)}</h1>
      <p className="num mt-2 text-muted-foreground">
        {fmt.date(exam.startsAt, { day: "numeric", month: "long", year: "numeric" })} · {fill(c.meritSub, { n: fmt.num(merit.participants) })}
      </p>
      <div className="mt-8">
        <MeritTable entries={merit.entries} fmt={fmt} pick={bi} labels={{ you: c.you, rank: c.rank, name: c.name, marks: c.marks, time: c.time }} />
      </div>
      <div className="mt-8 rounded-3xl bg-brand-soft p-6 text-brand-ink">
        <p className="text-lg font-semibold">{sc.liveTitle}</p>
        <p className="mt-1 text-[15px] opacity-85">{sc.liveSub}</p>
        <Button asChild size="xl" className="mt-4">
          <TabLink href="/login">{sc.startFree}</TabLink>
        </Button>
      </div>
    </div>
  );
}
