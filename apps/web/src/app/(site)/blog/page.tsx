import type { Metadata } from "next";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { ForwardLink } from "@/components/shared/nav-link";
import { Emoji3D } from "@/components/media/emoji-3d";
import { siteCopy } from "@/features/site/copy";
import { POSTS } from "@/data/site";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getCopy(siteCopy);
  return { title: c.blogTitle, description: c.blogSub };
}

/** SEO-04: study guides, exam schedules and product news. */
export default async function BlogPage() {
  const [c, bi, fmt] = await Promise.all([getCopy(siteCopy), getBi(), getFormat()]);
  const cat = { guide: c.catGuide, routine: c.catRoutine, product: c.catProduct };
  const [lead, ...rest] = POSTS;
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="display-tight text-[2.4rem] font-semibold">{c.blogTitle}</h1>
      <p className="mt-2 text-muted-foreground">{c.blogSub}</p>
      <ForwardLink href={`/blog/${lead.slug}`} className="mt-10 flex flex-col gap-5 rounded-3xl bg-paper p-6 ring-1 ring-paper-line sm:flex-row sm:items-center">
        <Emoji3D name={lead.art} size={96} />
        <div>
          <p className="text-[13px] font-medium text-primary">{cat[lead.category]}</p>
          <h2 className="mt-1 font-paper text-[1.6rem] leading-snug font-semibold">{bi(lead.title)}</h2>
          <p className="mt-2 text-muted-foreground">{bi(lead.excerpt)}</p>
          <p className="num mt-3 text-[13px] text-muted-foreground">
            {fmt.date(lead.publishedAt, { day: "numeric", month: "long", year: "numeric" })} · {fill(c.minutesRead, { n: fmt.num(lead.minutes) })}
          </p>
        </div>
      </ForwardLink>
      <ul className="mt-6 divide-y">
        {rest.map((p) => (
          <li key={p.slug}>
            <ForwardLink href={`/blog/${p.slug}`} className="flex items-start gap-4 py-5">
              <Emoji3D name={p.art} size={44} />
              <div className="min-w-0">
                <p className="text-[12.5px] font-medium text-primary">{cat[p.category]}</p>
                <h3 className="text-[1.15rem] font-semibold">{bi(p.title)}</h3>
                <p className="mt-1 text-[15px] text-muted-foreground">{bi(p.excerpt)}</p>
                <p className="num mt-2 text-[12.5px] text-muted-foreground">
                  {fmt.date(p.publishedAt, { day: "numeric", month: "long" })} · {fill(c.minutesRead, { n: fmt.num(p.minutes) })}
                </p>
              </div>
            </ForwardLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
