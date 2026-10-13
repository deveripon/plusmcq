import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { Emoji3D } from "@/components/media/emoji-3d";
import { TabLink } from "@/components/shared/nav-link";
import { siteCopy } from "@/features/site/copy";
import { PartnerForm } from "@/features/site/apply-forms";
import { PARTNER_PROGRAM } from "@/data/billing";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(siteCopy)).partners };
}

/** REF-05: coaching partner codes. */
export default async function PartnersPage() {
  const [c, fmt] = await Promise.all([getCopy(siteCopy), getFormat()]);
  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <Emoji3D name="handshake" size={72} />
        <h1 className="display-tight mt-4 text-[2.4rem] leading-tight font-semibold">{c.partTitle}</h1>
        <p className="mt-3 text-[1.05rem] text-muted-foreground">{fill(c.partSub, { d: fmt.pct(PARTNER_PROGRAM.studentDiscount), c: fmt.pct(PARTNER_PROGRAM.commission) })}</p>
        <h2 className="mt-10 mb-3 text-lg font-semibold">{c.partList}</h2>
        <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
          {PARTNER_PROGRAM.partners.map((p) => (
            <li key={p.code} className="flex items-center justify-between gap-3 px-4 py-3">
              <span>
                <span className="block font-medium">{p.name}</span>
                <span className="num block text-[12.5px] text-muted-foreground">
                  {p.code} · {fill(c.partStudents, { n: fmt.num(p.students) })}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[15px]">
          {c.partOrg}{" "}
          <TabLink href="/org" className="font-medium text-primary underline-offset-4 hover:underline">
            {c.forSchools}
          </TabLink>
        </p>
      </div>
      <div className="lg:pt-24">
        <div className="sticky top-24 rounded-3xl bg-card p-6 ring-1 ring-border">
          <p className="mb-4 text-lg font-semibold">{c.partApply}</p>
          <PartnerForm />
        </div>
      </div>
    </div>
  );
}
