import type { Metadata } from "next";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { ForwardLink } from "@/components/shared/nav-link";
import { Pill } from "@/components/shared/pill";
import { orgCopy } from "@/features/org/copy";
import { subjectById } from "@/data/subjects";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).papersTitle };
}

export default async function PapersPage() {
  const [c, bi, fmt, papers] = await Promise.all([getCopy(orgCopy), getBi(), getFormat(), api.org.papers()]);
  const tone = { draft: "neutral", ready: "brand", printed: "lagoon", scanned: "marigold" } as const;
  return (
    <Screen width="wide">
      <PageHeader title={c.papersTitle} subtitle={c.papersSub} />
      <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
        {papers.map((p) => (
          <li key={p.id}>
            <ForwardLink href={`/org/papers/${p.id}`} className="flex flex-wrap items-center gap-3 px-4 py-3.5 hover:bg-muted/40">
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{p.title}</span>
                <span className="num block text-[12.5px] text-muted-foreground">
                  {bi(subjectById.get(p.subjectId)?.name)} · {fmt.num(p.questionIds.length)} · {fill(c.minutes, { n: fmt.num(p.minutes) })} · {p.sets.join(", ")}
                </span>
              </span>
              <Pill tone={tone[p.status]}>{c[p.status]}</Pill>
            </ForwardLink>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
