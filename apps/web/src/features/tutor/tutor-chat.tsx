"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, BookMarked, Calculator, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Question, TutorMessage } from "@plusmcq/contracts";
import { MathText } from "@/components/shared/math-text";
import { Segmented } from "@/components/shared/segmented";
import { LogoMark } from "@/components/brand/logo";
import { UserAvatar } from "@/components/media/user-avatar";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { TUTOR_SUGGESTIONS } from "@/data/tutor";
import { ENTITLEMENTS } from "@/data/billing";
import { useAccount } from "@/stores/account-store";
import { cn } from "@/lib/utils";
import { tutorReply } from "./engine";
import { tutorCopy } from "./copy";
import { localId } from "@/lib/id";

/**
 * The tutor conversation (TUT-01…06). Socratic mode asks guiding questions instead of
 * handing over answers; every reply shows what it was grounded on.
 */
export function TutorChat({ initial = [], question, className, compact }: { initial?: TutorMessage[]; question?: Question; className?: string; compact?: boolean }) {
  const c = useCopy(tutorCopy);
  const bi = useBi();
  const { locale, fmt } = usePrefs();
  const plan = useAccount((s) => s.plan);
  const seed = useAccount((s) => s.profile.avatarSeed);
  const [messages, setMessages] = useState<TutorMessage[]>(initial);
  const [socratic, setSocratic] = useState(true);
  const [replyLocale, setReplyLocale] = useState(locale);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [used, setUsed] = useState(2);
  const endRef = useRef<HTMLDivElement>(null);
  const limit = ENTITLEMENTS[plan].tutorMessagesPerDay;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, thinking]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || thinking || used >= limit) return;
    const mine: TutorMessage = { id: localId("me"), role: "student", text: trimmed, at: new Date().toISOString() };
    setMessages((m) => [...m, mine]);
    setDraft("");
    setThinking(true);
    setUsed((u) => u + 1);
    setTimeout(() => {
      setMessages((m) => [...m, tutorReply({ text: trimmed, question, socratic, locale: replyLocale })]);
      setThinking(false);
    }, 900);
  }

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <Segmented
          size="sm"
          value={socratic ? "s" : "d"}
          onChange={(v) => setSocratic(v === "s")}
          options={[
            { value: "s", label: c.socratic },
            { value: "d", label: c.direct },
          ]}
        />
        {!compact && (
          <Segmented
            size="sm"
            ariaLabel={c.language}
            value={replyLocale}
            onChange={setReplyLocale}
            options={[
              { value: "bn", label: "বাংলা" },
              { value: "en", label: "English" },
            ]}
          />
        )}
        <span className="num text-[12px] text-muted-foreground">{fill(c.limit, { used: fmt.num(used), limit: fmt.num(limit) })}</span>
      </div>

      <div className={cn("min-h-0 flex-1 space-y-4 overflow-y-auto", compact ? "max-h-[46dvh]" : "")} aria-live="polite">
        {messages.map((m) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex gap-2.5", m.role === "student" && "flex-row-reverse")}>
            {m.role === "student" ? <UserAvatar seed={seed} name="" size="sm" /> : <LogoMark className="size-8 shrink-0" />}
            <div className={cn("max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed", m.role === "student" ? "rounded-tr-md bg-graphite text-background" : "rounded-tl-md bg-card ring-1 ring-border", m.refused && "bg-marigold-soft ring-marigold/40")}>
              <MathText text={m.text} as="div" />
              {(m.grounding?.length || m.checked?.length) && (
                <div className="mt-2 space-y-1 border-t border-border/70 pt-2 text-[12px] text-muted-foreground">
                  {m.grounding && m.grounding.length > 0 && (
                    <p className="flex items-center gap-1.5">
                      <BookMarked className="size-3.5" aria-hidden />
                      {c.from}: {m.grounding.map((g) => (g.kind === "question" ? c.fromQuestion : g.kind === "explanation" ? c.fromExplanation : c.fromConcept)).join(", ")}
                    </p>
                  )}
                  {m.checked?.map((k) => (
                    <p key={k.expression} className="flex items-center gap-1.5">
                      <Calculator className="size-3.5" aria-hidden />
                      {c.checked}: <span className="num font-mono text-foreground/80">{k.expression} = {k.result}</span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}
        <AnimatePresence>
          {thinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2.5">
              <LogoMark className="size-8" />
              <span className="flex gap-1 rounded-2xl rounded-tl-md bg-card px-4 py-3 ring-1 ring-border" aria-label={c.thinking}>
                {[0, 1, 2].map((i) => (
                  <motion.span key={i} className="size-1.5 rounded-full bg-muted-foreground" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }} />
                ))}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={endRef} />
      </div>

      <div className="pt-3">
        <div className="no-scrollbar -mx-1 mb-2 flex gap-2 overflow-x-auto px-1">
          {TUTOR_SUGGESTIONS.map((s) => (
            <button key={s.en} type="button" onClick={() => send(bi(s))} className="shrink-0 rounded-full bg-muted px-3 py-1.5 text-[13px] whitespace-nowrap hover:bg-accent">
              {bi(s)}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="flex items-end gap-2 rounded-2xl bg-card p-1.5 ring-1 ring-border focus-within:ring-primary/60"
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(draft);
              }
            }}
            rows={1}
            placeholder={c.placeholder}
            className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <button type="submit" disabled={!draft.trim() || thinking} className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40" aria-label={c.send}>
            <ArrowUp className="size-5" />
          </button>
        </form>
        <p className="mt-2 flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
          {c.safety}
        </p>
      </div>
    </div>
  );
}
