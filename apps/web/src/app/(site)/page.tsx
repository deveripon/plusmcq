import type { Metadata } from "next";
import Image from "next/image";
import { Check, ChevronRight, MessageCircle } from "lucide-react";
import { api } from "@/services";
import { getBi, getCopy } from "@/i18n/get-copy";
import { getFormat } from "@/lib/format.server";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { BrandLogo } from "@/components/media/brand-logo";
import { UserAvatar } from "@/components/media/user-avatar";
import { TabLink, ForwardLink } from "@/components/shared/nav-link";
import { Countdown } from "@/components/shared/countdown";
import { siteCopy } from "@/features/site/copy";
import { DemoQuestion } from "@/features/site/demo-question";
import { GetAppSection, HeroInstallStrip } from "@/features/site/install-app";
import { SUBJECTS } from "@/data/subjects";
import { BOARDS } from "@/data/exams";
import { PAYMENT_METHODS } from "@/data/billing";
import { GUARDIAN } from "@/data/people";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getCopy(siteCopy);
  return { title: { absolute: `PLUS-MCQ — ${c.heroTitle}` }, description: c.heroSub };
}

/** SEO-02: the public home page, written for students and the parents who pay. */
export default async function HomePage() {
  const [c, bi, fmt, demo, lives, merit] = await Promise.all([getCopy(siteCopy), getBi(), getFormat(), api.questions.get("phy-001"), api.exams.liveExams(), api.exams.merit("live-38")]);
  const next = lives.find((l) => l.status === "upcoming" && l.kind === "live");
  const covers = SUBJECTS.filter((s) => s.cover);
  const features = [
    { art: "light-bulb", t: c.f1, b: c.f1b },
    { art: "notebook", t: c.f2, b: c.f2b },
    { art: "scroll", t: c.f3, b: c.f3b },
    { art: "bullseye", t: c.f4, b: c.f4b },
  ];
  return (
    <>
      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
        <div className="min-w-0">
          <h1 className="display-tight text-[2.5rem] leading-[1.08] font-semibold text-balance sm:text-[3.4rem]">{c.heroTitle}</h1>
          <p className="mt-5 max-w-xl text-[1.1rem] leading-relaxed text-muted-foreground">{c.heroSub}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="xl" className="px-6">
              <TabLink href="/login">{c.heroCta}</TabLink>
            </Button>
            <Button asChild size="xl" variant="outline" className="px-6">
              <TabLink href="/live/results/live-38">{c.heroCta2}</TabLink>
            </Button>
          </div>
          <p className="mt-4 text-[13.5px] text-muted-foreground">{c.heroNote}</p>
          <HeroInstallStrip className="mt-6" />
        </div>
        {demo && <DemoQuestion question={demo} />}
      </section>

      <section className="shelf overflow-hidden border-y bg-surface-2 py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="display-tight max-w-2xl text-[1.8rem] leading-tight font-semibold sm:text-[2.2rem]">{c.booksTitle}</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">{c.booksSub}</p>
        </div>
        <div className="mt-8 flex w-max gap-5 shelf-track" aria-hidden>
          {[...covers, ...covers].map((s, i) => (
            <div key={`${s.id}-${i}`} className="relative aspect-[52/68] w-28 shrink-0 overflow-hidden rounded-[4px_8px_8px_4px] shadow-[0_10px_24px_-10px_rgba(0,0,0,.35)] sm:w-32">
              <Image src={s.cover!} alt="" fill sizes="128px" className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="display-tight text-[1.8rem] font-semibold sm:text-[2.2rem]">{c.featuresTitle}</h2>
        <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {features.map((f) => (
            <li key={f.t} className="flex gap-4">
              <Emoji3D name={f.art} size={48} />
              <div>
                <p className="text-[1.1rem] font-semibold">{f.t}</p>
                <p className="mt-1 text-muted-foreground">{f.b}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <GetAppSection />

      <section className="bg-graphite py-16 text-background">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="display-tight text-[1.8rem] leading-tight font-semibold sm:text-[2.2rem]">{c.parentsTitle}</h2>
            <p className="mt-3 text-[1.05rem] opacity-75">{c.parentsSub}</p>
            <ul className="mt-6 space-y-3">
              {[c.parentsPoints1, c.parentsPoints2, c.parentsPoints3, c.parentsPoints4].map((p) => (
                <li key={p} className="flex gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary">
                    <Check className="size-3.5 text-primary-foreground" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-sm rounded-[2.2rem] bg-background p-3 text-foreground shadow-2xl">
            <div className="rounded-[1.7rem] bg-muted p-4">
              <div className="flex items-center gap-2 border-b border-border pb-3">
                <UserAvatar seed={GUARDIAN.avatarSeed} name={GUARDIAN.name} size="sm" />
                <span className="text-sm font-semibold">{GUARDIAN.name}</span>
                <MessageCircle className="ml-auto size-4 text-muted-foreground" />
              </div>
              <p className="mt-4 mb-1 text-[11px] text-muted-foreground">{c.smsFrom}</p>
              <p className="max-w-[90%] rounded-2xl rounded-tl-md bg-card p-3 text-[14px] leading-relaxed shadow-sm">{c.smsText}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className="display-tight text-[1.8rem] leading-tight font-semibold sm:text-[2.2rem]">{c.liveTitle}</h2>
          <p className="mt-3 text-muted-foreground">{c.liveSub}</p>
          {next && (
            <div className="mt-6 inline-block rounded-2xl bg-coral-soft px-5 py-4 text-coral-ink">
              <p className="text-[13px]">{c.nextLive}</p>
              <Countdown to={next.startsAt} className="num display-tight text-[2.2rem] leading-none font-semibold" />
            </div>
          )}
        </div>
        <div className="rounded-3xl bg-card p-5 ring-1 ring-border">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">{c.lastMerit}</p>
            <ForwardLink href="/live/results/live-38" className="inline-flex items-center text-sm font-medium text-primary">
              {fmt.num(merit.participants)}
              <ChevronRight className="size-4" />
            </ForwardLink>
          </div>
          <ol className="space-y-1">
            {merit.entries.slice(0, 5).map((e) => (
              <li key={e.rank} className="flex items-center gap-3 rounded-xl px-2 py-2">
                <span className="num w-5 text-center font-semibold text-muted-foreground">{fmt.num(e.rank)}</span>
                <UserAvatar seed={e.avatarSeed} name={e.displayName} size="sm" />
                <span className="flex-1 font-medium">{e.displayName}</span>
                <span className="num font-semibold">{fmt.num(e.score)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y bg-surface-2">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="display-tight text-[1.6rem] font-semibold">{c.boardsTitle}</h2>
          <p className="mt-1 text-muted-foreground">{c.boardsSub}</p>
          <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {BOARDS.slice(0, 10).map((b) => (
              <li key={b.id}>
                <ForwardLink href={`/ssc/physics/${b.id}-2024`} className="block rounded-xl bg-card px-3 py-3 text-[14.5px] ring-1 ring-border hover:ring-primary">
                  {bi(b.name)} · {fmt.num(2024, { useGrouping: false })}
                </ForwardLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <h2 className="display-tight text-[1.8rem] font-semibold sm:text-[2.2rem]">{c.pricingTitle}</h2>
        <p className="mt-2 text-muted-foreground">{c.pricingSub}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {PAYMENT_METHODS.map((m) => (
            <BrandLogo key={m.id} src={m.logo} name={bi(m.name)} className="h-12 w-20" />
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="xl" className="px-6">
            <TabLink href="/login">{c.closing}</TabLink>
          </Button>
          <Button asChild size="xl" variant="outline" className="px-6">
            <TabLink href="/plans">{c.seePlans}</TabLink>
          </Button>
        </div>
      </section>
    </>
  );
}
