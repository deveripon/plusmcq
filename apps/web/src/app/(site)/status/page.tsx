import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { getBi, getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { getFormat } from "@/lib/format.server";
import { siteCopy } from "@/features/site/copy";
import { STATUS } from "@/data/site";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(siteCopy)).statusTitle };
}

/** OBS-04: public status page. */
export default async function StatusPage() {
  const [c, bi, fmt] = await Promise.all([getCopy(siteCopy), getBi(), getFormat()]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="display-tight text-[2.4rem] font-semibold">{c.statusTitle}</h1>
      <div className="mt-6 flex items-center gap-3 rounded-2xl bg-brand-soft p-5 text-brand-ink">
        <CheckCircle2 className="size-7" />
        <div>
          <p className="text-lg font-semibold">{c.allGood}</p>
          <p className="num text-[13px] opacity-90">{fill(c.checked, { t: fmt.time(STATUS.checkedAt) })}</p>
        </div>
      </div>
      <ul className="mt-8 space-y-6">
        {STATUS.components.map((comp) => (
          <li key={comp.id}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-medium">{bi(comp.name)}</p>
              <p className="num text-[13px] text-muted-foreground">{fill(c.uptime, { p: fmt.pct(comp.uptime, 2) })}</p>
            </div>
            <div className="mt-2 flex h-8 gap-[2px]" aria-hidden>
              {STATUS.days.map((d, i) => (
                <span key={i} className={cn("flex-1 rounded-[2px]", d === "operational" ? "bg-primary/70" : d === "degraded" ? (comp.id === "payments" || comp.id === "live" ? "bg-marigold" : "bg-primary/70") : "bg-coral")} />
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
              <span>{c.ninetyDays}</span>
              <span>{c.today}</span>
            </div>
          </li>
        ))}
      </ul>
      <h2 className="mt-12 mb-3 text-lg font-semibold">{c.incidents}</h2>
      <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
        {STATUS.incidents.map((i) => (
          <li key={i.at} className="p-4">
            <p className="font-medium">{bi(i.title)}</p>
            <p className="num text-[13px] text-muted-foreground">
              {fmt.date(i.at, { day: "numeric", month: "long" })} · {fill(c.resolvedIn, { n: fmt.num(i.minutes) })}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
