import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { BackLink, TabLink } from "@/components/shared/nav-link";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Button } from "@/components/ui/button";
import { siteCopy } from "@/features/site/copy";
import { POSTS } from "@/data/site";

type Props = PageProps<"/blog/[slug]">;

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const post = POSTS.find((p) => p.slug === slug);
  const bi = await getBi();
  return post ? { title: bi(post.title), description: bi(post.excerpt) } : {};
}

export default async function PostPage(props: Props) {
  const { slug } = await props.params;
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) notFound();
  const [c, bi, fmt] = await Promise.all([getCopy(siteCopy), getBi(), getFormat()]);
  return (
    <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <BackLink href="/blog" className="-ml-2 inline-flex h-9 items-center gap-0.5 rounded-lg pr-2 pl-1 text-[15px] font-medium text-primary">
        <ChevronLeft className="size-5" />
        {c.blogTitle}
      </BackLink>
      <Emoji3D name={post.art} size={72} className="mt-6" />
      <h1 className="mt-4 font-paper text-[2.1rem] leading-tight font-semibold text-balance">{bi(post.title)}</h1>
      <p className="num mt-3 text-[13.5px] text-muted-foreground">
        {fmt.date(post.publishedAt, { day: "numeric", month: "long", year: "numeric" })} · {fill(c.minutesRead, { n: fmt.num(post.minutes) })}
      </p>
      <p className="mt-8 font-paper text-[1.2rem] leading-relaxed text-foreground/90">{bi(post.excerpt)}</p>
      <div className="mt-6 space-y-5 font-paper text-[1.08rem] leading-[1.9]">
        {post.body.map((p, i) => (
          <p key={i}>{bi(p)}</p>
        ))}
      </div>
      <div className="mt-12 rounded-3xl bg-brand-soft p-6 text-brand-ink">
        <p className="text-lg font-semibold">{c.closing}</p>
        <Button asChild size="xl" className="mt-4">
          <TabLink href="/login">{c.heroCta}</TabLink>
        </Button>
      </div>
    </article>
  );
}
