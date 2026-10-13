"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Receipt } from "lucide-react";
import type { Payment } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/media/brand-logo";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ForwardLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { Pill } from "@/components/shared/pill";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { PAYMENT_METHODS } from "@/data/billing";
import { accountCopy } from "./account-copy";
import { useNow } from "@/hooks/use-clock";

/** REN-01…03: plan status, no auto-renew, receipts with VAT, 7-day refund. */
export function BillingView({ payments, paidBy }: { payments: Payment[]; paidBy: "guardian" | "student" }) {
  const now = useNow();
  const c = useCopy(accountCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const plan = useAccount((s) => s.plan);
  const expires = useAccount((s) => s.planExpiresAt);
  const [receipt, setReceipt] = useState<Payment | null>(null);
  const daysLeft = Math.max(0, Math.round((Date.parse(expires) - now) / 86_400_000));
  const method = (id: Payment["method"]) => PAYMENT_METHODS.find((m) => m.id === id);

  return (
    <>
      <section className="rounded-3xl bg-primary p-5 text-primary-foreground">
        <div className="flex items-center gap-4">
          <Emoji3D name="gem-stone" size={56} />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] opacity-90">{c.current}</p>
            <p className="text-[1.5rem] leading-tight font-semibold">{plan === "free" ? "Free" : "Plus"}</p>
            <p className="num text-[14px] opacity-90" suppressHydrationWarning>
              {fill(c.until, { d: fmt.date(expires, { day: "numeric", month: "long", year: "numeric" }), n: fmt.num(daysLeft) })}
            </p>
          </div>
        </div>
        <p className="mt-4 border-t border-white/20 pt-3 text-[13.5px] opacity-90">{c.noAutoRenew}</p>
        <p className="mt-1 text-[13px] opacity-75">{fill(c.paidBy, { who: paidBy === "guardian" ? c.guardianWho : c.studentWho })}</p>
        <Button asChild size="xl" variant="marigold" className="mt-4 w-full">
          <ForwardLink href="/checkout?plan=plus&months=6">{c.extend}</ForwardLink>
        </Button>
        <p className="mt-2 text-center text-[12.5px] opacity-90">{c.extendNote}</p>
      </section>

      <Section title={c.history}>
        <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
          {payments.map((p) => {
            const m = method(p.method);
            const refundable = p.status === "paid" && now - Date.parse(p.paidAt) < 7 * 86_400_000;
            return (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                {m && <BrandLogo src={m.logo} name={bi(m.name)} />}
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium">
                    Plus · {fmt.num(p.months)} {bi({ bn: "মাস", en: p.months > 1 ? "months" : "month" })}
                  </span>
                  <span className="num block text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                    {fmt.date(p.paidAt, { day: "numeric", month: "short", year: "numeric" })} · {p.trxId}
                  </span>
                </span>
                <span className="text-right">
                  <span className="num block font-semibold">{fmt.taka(p.amount)}</span>
                  <Pill tone={p.status === "paid" ? "brand" : "neutral"}>{p.status === "paid" ? c.paid : c.refunded}</Pill>
                </span>
                <button type="button" onClick={() => setReceipt(p)} className="grid size-10 place-items-center rounded-xl text-muted-foreground hover:bg-muted" aria-label={c.receipt}>
                  <Receipt className="size-5" />
                </button>
                {refundable && <span className="sr-only">{c.refund}</span>}
              </li>
            );
          })}
        </ul>
      </Section>

      <ResponsiveSheet
        open={Boolean(receipt)}
        onOpenChange={(o) => !o && setReceipt(null)}
        title={receipt ? fill(c.receiptTitle, { id: receipt.id.replace("pay-", "") }) : ""}
        footer={
          receipt && (
            <Button
              variant="outline"
              size="xl"
              className="w-full"
              disabled={!(receipt.status === "paid" && now - Date.parse(receipt.paidAt) < 7 * 86_400_000)}
              onClick={() => {
                toast.success(c.refundSub);
                setReceipt(null);
              }}
            >
              {receipt.status === "paid" && now - Date.parse(receipt.paidAt) < 7 * 86_400_000 ? c.refund : c.refundClosed}
            </Button>
          )
        }
      >
        {receipt && (
          <div className="rounded-2xl bg-paper p-4 font-paper ring-1 ring-paper-line">
            <dl className="num space-y-2 text-[14.5px]">
              {[
                [c.trx, receipt.trxId],
                [c.method, bi(method(receipt.method)?.name)],
                [c.date, fmt.date(receipt.paidAt, { day: "numeric", month: "long", year: "numeric" })],
                [c.base, fmt.taka(receipt.amount - receipt.vat)],
                [c.vatLine, fmt.taka(receipt.vat)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 border-t border-dashed pt-2 text-base font-semibold">
                <dt>{c.amount}</dt>
                <dd>{fmt.taka(receipt.amount)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-[12px] text-muted-foreground">{c.bin}</p>
          </div>
        )}
      </ResponsiveSheet>
    </>
  );
}
