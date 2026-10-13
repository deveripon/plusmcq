import type { Metadata } from "next";
import { getBi, getCopy } from "@/i18n/get-copy";
import { siteCopy } from "@/features/site/copy";
import { OTHER_CREDITS, SCHOOL_CREDITS } from "@/data/credits";
import { SCHOOLS } from "@/data/people";
import { SchoolLogo } from "@/components/media/school-logo";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(siteCopy)).credits };
}

export default async function CreditsPage() {
  const [c, bi] = await Promise.all([getCopy(siteCopy), getBi()]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="display-tight text-[2.4rem] font-semibold">{c.credits}</h1>
      <ul className="mt-8 divide-y rounded-2xl bg-card ring-1 ring-border">
        {OTHER_CREDITS.map((cr) => (
          <li key={cr.where} className="p-4">
            <p className="font-semibold">{bi(cr.what)}</p>
            <p className="text-[14.5px]">{cr.who}</p>
            <p className="text-[13px] text-muted-foreground">{bi(cr.licence)}</p>
            <a href={cr.where} target="_blank" rel="noreferrer" className="text-[13px] break-all text-primary hover:underline">
              {cr.where}
            </a>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 mb-3 text-lg font-semibold">{bi({ bn: "স্কুলের লোগো (উইকিপিডিয়া)", en: "School crests (Wikipedia)" })}</h2>
      <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
        {SCHOOL_CREDITS.map((s) => {
          const school = SCHOOLS.find((x) => x.id === s.schoolId);
          return (
            <li key={s.name} className="flex items-center gap-3 p-3">
              {school && <SchoolLogo school={school} alt="" size={36} />}
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-medium">{s.name}</span>
                <a href={s.page} target="_blank" rel="noreferrer" className="block truncate text-[12.5px] text-primary hover:underline">
                  {s.file}
                </a>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
