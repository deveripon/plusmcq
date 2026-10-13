import type { Metadata } from "next";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { ForwardLink } from "@/components/shared/nav-link";
import { SchoolLogo } from "@/components/media/school-logo";
import { archiveCopy } from "@/features/archive/copy";
import { examCopy } from "@/features/exam/copy";
import { SCHOOL_PAPERS } from "@/data/exams";
import { SCHOOLS } from "@/data/people";
import { subjectById } from "@/data/subjects";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(archiveCopy)).schoolsTitle };
}

/** ARC-02: test papers from well-known schools, practised as custom sets of their subject. */
export default async function SchoolsPage() {
  const [c, ec, bi, fmt] = await Promise.all([getCopy(archiveCopy), getCopy(examCopy), getBi(), getFormat()]);
  const schools = SCHOOLS.filter((s) => SCHOOL_PAPERS.some((p) => p.schoolId === s.id));
  return (
    <Screen width="wide">
      <PageHeader title={c.schoolsTitle} subtitle={c.schoolsSub} back="/exams" backLabel={ec.hubTitle} />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {schools.map((s) => (
          <li key={s.id} className="rounded-2xl bg-card p-4 ring-1 ring-border">
            <div className="flex items-center gap-3">
              <SchoolLogo school={s} alt={bi(s.name)} size={48} />
              <div className="min-w-0">
                <p className="truncate font-semibold">{bi(s.name)}</p>
                <p className="text-[13px] text-muted-foreground">{bi(s.district)}</p>
              </div>
            </div>
            <ul className="mt-3 space-y-1.5">
              {SCHOOL_PAPERS.filter((p) => p.schoolId === s.id).map((p) => (
                <li key={p.id}>
                  <ForwardLink href={`/exam/custom?s=${p.subjectId}&n=${p.questions}&m=${p.questions}`} className="flex items-center justify-between gap-2 rounded-xl bg-muted/60 px-3 py-2.5 text-[14px] hover:bg-brand-soft">
                    <span className="min-w-0 truncate">
                      {bi(p.exam)} {fmt.num(p.year, { useGrouping: false })} · {bi(subjectById.get(p.subjectId)?.name)}
                    </span>
                    <span className="num shrink-0 text-[12.5px] text-muted-foreground">{fill(c.questions, { n: fmt.num(p.questions) })}</span>
                  </ForwardLink>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[12.5px] text-muted-foreground">{c.credit}</p>
    </Screen>
  );
}
