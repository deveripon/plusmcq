"use client";

import { useState } from "react";
import { toast } from "sonner";
import { BarChart3, Bookmark, CalendarRange, CloudDownload, CreditCard, Gift, LifeBuoy, Lock, Pencil, Settings, Smartphone } from "lucide-react";
import type { BadgeDef, School } from "@plusmcq/contracts";
import { XP_BY_DIFFICULTY } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/media/user-avatar";
import { SchoolLogo } from "@/components/media/school-logo";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Meter } from "@/components/shared/progress-ring";
import { Section } from "@/components/shared/section";
import { Stat } from "@/components/shared/stat";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { classLabel, GROUP_LABEL, VERSION_LABEL } from "@/lib/labels";
import { useAccount } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { levelFromXp } from "@/data/game";
import { CERTIFICATES } from "@/data/progress";
import { cn } from "@/lib/utils";
import { meCopy } from "./copy";

const AVATAR_SEEDS = ["Nusrat-Jahan-9", "Nusrat-a", "Nusrat-b", "Nusrat-c", "Nusrat-d", "Nusrat-e", "Nusrat-f", "Nusrat-g"];

/** ONB-04, ONB-05, XPL-01, XPL-03, XPL-05: profile, year-end class change, level and the XP rules. */
export function MeView({ school, badges, answered, accuracy, joinedAt }: { school?: School; badges: (BadgeDef & { value: number; earnedAt?: string })[]; answered: number; accuracy: number; joinedAt: string }) {
  const c = useCopy(meCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const profile = useAccount((s) => s.profile);
  const setProfile = useAccount((s) => s.setProfile);
  const plan = useAccount((s) => s.plan);
  const expires = useAccount((s) => s.planExpiresAt);
  const xp = useProgress((s) => s.xp);
  const streak = useProgress((s) => s.streak);
  const level = levelFromXp(xp);
  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName);
  const [draftSeed, setDraftSeed] = useState(profile.avatarSeed);
  const earned = badges.filter((b) => b.earnedAt);

  return (
    <>
      <section className="flex flex-col items-center pt-4 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
        <div className="relative">
          <UserAvatar seed={profile.avatarSeed} name={profile.displayName} size="2xl" />
          <button type="button" onClick={() => { setDraftName(profile.displayName); setDraftSeed(profile.avatarSeed); setEditOpen(true); }} className="absolute right-0 bottom-0 grid size-9 place-items-center rounded-full bg-graphite text-background ring-4 ring-background" aria-label={c.edit}>
            <Pencil className="size-4" />
          </button>
        </div>
        <div className="mt-3 min-w-0 sm:mt-0">
          <h1 className="display-tight text-[1.9rem] leading-tight font-semibold">{profile.displayName}</h1>
          <p className="text-[14.5px] text-muted-foreground">
            {bi(classLabel(profile.classLevel))} · {bi(GROUP_LABEL[profile.group])} · {bi(VERSION_LABEL[profile.version])}
          </p>
          {school && (
            <p className="mt-2 inline-flex items-center gap-2 text-[14px]">
              <SchoolLogo school={school} alt="" size={24} className="rounded-md" />
              {bi(school.name)}
            </p>
          )}
          <p className="num mt-1 text-[12.5px] text-muted-foreground" suppressHydrationWarning>
            {fill(c.joined, { d: fmt.date(joinedAt, { month: "long", year: "numeric" }) })} · {plan === "free" ? c.planFree : fill(c.planPlus, { d: fmt.date(expires, { day: "numeric", month: "short" }) })}
          </p>
        </div>
      </section>

      <section className="mt-6 rounded-3xl bg-graphite p-5 text-background">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-full border-[3px] border-marigold">
            <span className="num display-tight text-2xl font-semibold">{fmt.num(level.level)}</span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] opacity-70">{fill(c.level, { n: fmt.num(level.level) })}</p>
            <p className="text-[1.2rem] font-semibold">{bi(level.title)}</p>
            <Meter value={level.xpIntoLevel / level.xpForLevel} className="mt-2 h-2 bg-background/15" barClassName="bg-marigold" />
            <p className="num mt-1 text-[12.5px] opacity-70">
              {fmt.num(xp)} XP · {fill(c.toNext, { n: fmt.num(level.xpForLevel - level.xpIntoLevel) })}
            </p>
          </div>
        </div>
      </section>

      <div className="mt-3 grid grid-cols-4 gap-3 rounded-2xl bg-card p-4 text-center ring-1 ring-border">
        <Stat value={fmt.num(answered)} label={c.answered} />
        <Stat value={fmt.pct(accuracy)} label={c.accuracy} />
        <Stat value={fmt.num(streak)} label={c.streak} tone="text-marigold-ink" />
        <Stat value={fmt.num(earned.length)} label={c.badges} />
      </div>

      <Section title={c.badges} href="/me/badges" linkLabel={fill(c.badgesEarned, { n: fmt.num(earned.length), t: fmt.num(badges.length) })}>
        <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:px-0" tabIndex={0} aria-label={c.badges}>
          {badges.slice(0, 8).map((b) => (
            <li key={b.id} className="w-20 shrink-0 text-center">
              <span className={cn("mx-auto grid size-16 place-items-center rounded-2xl", b.earnedAt ? "bg-marigold-soft" : "bg-muted")}>
                <Emoji3D name={b.art} size={40} className={cn(!b.earnedAt && "opacity-35 grayscale")} />
              </span>
              <span className="mt-1.5 line-clamp-2 text-[12px] leading-tight">{bi(b.name)}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={c.xpRules}>
        <ListGroup footer={c.xpFair}>
          <ListRow title={c.xpEasy} trailing={<span className="num font-semibold text-foreground">+{fmt.num(XP_BY_DIFFICULTY.easy)}</span>} />
          <ListRow title={c.xpMedium} trailing={<span className="num font-semibold text-foreground">+{fmt.num(XP_BY_DIFFICULTY.medium)}</span>} />
          <ListRow title={c.xpHard} trailing={<span className="num font-semibold text-foreground">+{fmt.num(XP_BY_DIFFICULTY.hard)}</span>} />
          <ListRow title={c.xpBonus} trailing={<span className="num font-semibold text-foreground">{c.xpBonusValue}</span>} />
        </ListGroup>
      </Section>

      <Section title={c.certificates}>
        <ul className="grid gap-3 sm:grid-cols-3">
          {CERTIFICATES.map((cert) => (
            <li key={cert.id} className="flex items-center gap-3 rounded-2xl border-2 border-double border-marigold/50 bg-card p-3 sm:flex-col sm:items-start">
              <Emoji3D name={cert.art} size={36} />
              <span className="min-w-0">
                <span className="block text-[14.5px] leading-snug font-semibold">{bi(cert.title)}</span>
                <span className="num block text-[12px] text-muted-foreground">{bi(cert.detail)}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {profile.classLevel < 12 && (
        <Section>
          <div className="flex items-center gap-4 rounded-3xl bg-lagoon-soft p-5 text-lagoon-ink">
            <Emoji3D name="graduation-cap" size={56} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{c.yearEnd}</p>
              <p className="text-[14px] opacity-90">{c.yearEndBody}</p>
              <Button
                size="lg"
                className="mt-3 h-10 rounded-xl bg-lagoon text-white hover:bg-lagoon/90"
                onClick={() => {
                  setProfile({ classLevel: Math.min(12, profile.classLevel + 1) as typeof profile.classLevel });
                  toast.success(c.yearEndDone);
                }}
              >
                {c.yearEndCta}
              </Button>
            </div>
          </div>
        </Section>
      )}

      <div className="space-y-5 py-4">
        <ListGroup>
          <ListRow href="/progress" leading={<IconTile className="bg-brand-soft text-brand-ink"><BarChart3 /></IconTile>} title={c.progress} />
          <ListRow href="/plan" leading={<IconTile className="bg-lagoon-soft text-lagoon-ink"><CalendarRange /></IconTile>} title={c.plan} />
          <ListRow href="/me/saved" leading={<IconTile className="bg-marigold-soft text-marigold-ink"><Bookmark /></IconTile>} title={c.saved} />
          <ListRow href="/me/downloads" leading={<IconTile><CloudDownload /></IconTile>} title={c.downloads} />
        </ListGroup>
        <ListGroup>
          <ListRow href="/me/billing" leading={<IconTile className="bg-brand-soft text-brand-ink"><CreditCard /></IconTile>} title={c.billing} trailing={plan === "free" ? c.planFree : "Plus"} />
          <ListRow href="/me/invite" leading={<IconTile className="bg-rose-soft text-rose-ink"><Gift /></IconTile>} title={c.invite} subtitle={c.inviteSub} />
        </ListGroup>
        <ListGroup>
          <ListRow href="/me/settings" leading={<IconTile><Settings /></IconTile>} title={c.settings} />
          <ListRow href="/me/privacy" leading={<IconTile><Lock /></IconTile>} title={c.privacy} />
          <ListRow href="/me/devices" leading={<IconTile><Smartphone /></IconTile>} title={c.devices} />
          <ListRow href="/help" leading={<IconTile><LifeBuoy /></IconTile>} title={c.help} />
        </ListGroup>
      </div>

      <ResponsiveSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        title={c.edit}
        footer={
          <Button
            size="xl"
            className="w-full"
            disabled={!draftName.trim()}
            onClick={() => {
              setProfile({ displayName: draftName.trim().slice(0, 24), avatarSeed: draftSeed });
              setEditOpen(false);
              toast.success(c.savedToast);
            }}
          >
            {c.save}
          </Button>
        }
      >
        <label className="block">
          <span className="text-sm font-medium">{c.name}</span>
          <Input value={draftName} onChange={(e) => setDraftName(e.target.value)} className="mt-1.5 h-12 text-base" maxLength={24} />
          <span className="mt-1 block text-[12.5px] text-muted-foreground">{c.nameHint}</span>
        </label>
        <p className="mt-5 mb-2 text-sm font-medium">{c.avatar}</p>
        <div className="grid grid-cols-4 gap-3">
          {AVATAR_SEEDS.map((s) => (
            <button key={s} type="button" onClick={() => setDraftSeed(s)} aria-pressed={draftSeed === s} className={cn("rounded-full p-1 ring-2 transition", draftSeed === s ? "ring-primary" : "ring-transparent hover:ring-border")}>
              <UserAvatar seed={s} name="" size="lg" className="mx-auto" />
            </button>
          ))}
        </div>
      </ResponsiveSheet>
    </>
  );
}
