import type { Metadata } from "next";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { Emoji3D } from "@/components/media/emoji-3d";
import { UserAvatar } from "@/components/media/user-avatar";
import { siteCopy } from "@/features/site/copy";
import { AmbassadorForm } from "@/features/site/apply-forms";
import { AMBASSADOR_PROGRAM } from "@/data/billing";
import { schoolById } from "@/data/people";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(siteCopy)).ambassadors };
}

/** REF-04: school ambassadors. */
export default async function AmbassadorsPage() {
  const [c, bi, fmt] = await Promise.all([getCopy(siteCopy), getBi(), getFormat()]);
  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <Emoji3D name="megaphone" size={72} />
        <h1 className="display-tight mt-4 text-[2.4rem] leading-tight font-semibold">{c.ambTitle}</h1>
        <p className="mt-3 text-[1.05rem] text-muted-foreground">{c.ambSub}</p>
        <ul className="mt-8 space-y-5">
          {AMBASSADOR_PROGRAM.perks.map((p) => (
            <li key={p.art} className="flex gap-4">
              <Emoji3D name={p.art} size={40} />
              <div>
                <p className="font-semibold">{bi(p.title)}</p>
                <p className="text-muted-foreground">{bi(p.body)}</p>
              </div>
            </li>
          ))}
        </ul>
        <h2 className="mt-10 mb-3 text-lg font-semibold">{c.ambTop}</h2>
        <ol className="divide-y rounded-2xl bg-card ring-1 ring-border">
          {AMBASSADOR_PROGRAM.leaderboard.map((a, i) => (
            <li key={a.seed} className="flex items-center gap-3 px-4 py-3">
              <span className="num w-5 font-semibold text-muted-foreground">{fmt.num(i + 1)}</span>
              <UserAvatar seed={a.seed} name={a.name} size="md" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{a.name}</span>
                <span className="block truncate text-[12.5px] text-muted-foreground">{bi(schoolById.get(a.schoolId)?.name)}</span>
              </span>
              <span className="num text-sm font-semibold">{fill(c.signups, { n: fmt.num(a.signups) })}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="lg:pt-24">
        <div className="sticky top-24 rounded-3xl bg-card p-6 ring-1 ring-border">
          <p className="mb-4 text-lg font-semibold">{c.ambApply}</p>
          <AmbassadorForm />
        </div>
      </div>
    </div>
  );
}
