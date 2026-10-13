"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { ChevronDown, ChevronUp, EyeOff } from "lucide-react";
import type { League, LeagueMember } from "@plusmcq/contracts";
import { Switch } from "@/components/ui/switch";
import { Segmented } from "@/components/shared/segmented";
import { Countdown } from "@/components/shared/countdown";
import { UserAvatar } from "@/components/media/user-avatar";
import { Emoji3D } from "@/components/media/emoji-3d";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { schoolById } from "@/data/people";
import { LEAGUE_TIERS } from "@/data/game";
import { cn } from "@/lib/utils";
import { boardCopy } from "./copy";

type Scope = "league" | "class" | "district" | "school" | "friends";
type Board = { you: number; of: number; members: LeagueMember[] };

/** LGE-01…06: weekly league of 30, national/district/school/friends boards, opt-out and top three. */
export function LeaderboardView({ league, boards, top3 }: { league: League; boards: Record<Exclude<Scope, "league">, Board>; top3: LeagueMember[] }) {
  const c = useCopy(boardCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [scope, setScope] = useState<Scope>("league");
  const visible = useAccount((s) => s.privacy.showOnLeaderboards);
  const setPrivacy = useAccount((s) => s.setPrivacy);
  const xpWeek = useProgress((s) => s.xpWeek);
  const tierIndex = LEAGUE_TIERS.findIndex((t) => t.id === league.tier);
  const tier = LEAGUE_TIERS[tierIndex];
  const members = (scope === "league" ? league.members : boards[scope].members).map((m) => (m.isYou ? { ...m, xp: xpWeek } : m));

  return (
    <>
      <Segmented
        className="mb-5"
        value={scope}
        onChange={setScope}
        options={[
          { value: "league", label: c.league },
          { value: "class", label: c.class },
          { value: "district", label: c.district },
          { value: "school", label: c.school },
          { value: "friends", label: c.friends },
        ]}
      />

      {scope === "league" ? (
        <section className="mb-5 rounded-3xl p-5 text-white" style={{ background: `color-mix(in srgb, ${tier.color} 60%, #0e1c17)` }}>
          <div className="flex items-center gap-4">
            <Emoji3D name="trophy" size={60} />
            <div className="min-w-0 flex-1">
              <p className="text-[1.35rem] font-semibold">{fill(c.leagueName, { name: bi(tier.name) })}</p>
              <p className="text-[13.5px] opacity-90">{fill(c.leagueSub, { p: fmt.num(league.promote), r: fmt.num(league.relegate) })}</p>
            </div>
          </div>
          <ol className="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto" aria-label={c.rivers}>
            {LEAGUE_TIERS.map((t, i) => (
              <li key={t.id} className={cn("shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium", i === tierIndex ? "bg-white text-[#0e1c17]" : i < tierIndex ? "bg-white/15" : "bg-black/25 text-white/80")}>
                {bi(t.name)}
              </li>
            ))}
          </ol>
          <p className="num mt-4 flex items-center justify-between border-t border-white/25 pt-3 text-sm">
            <span className="opacity-90">{c.endsIn}</span>
            <Countdown to={league.weekEndsAt} className="font-semibold" />
          </p>
        </section>
      ) : (
        <p className="num mb-4 text-[15px] font-medium">{fill(c.yourRank, { r: fmt.ordinal(boards[scope].you), n: fmt.num(boards[scope].of) })}</p>
      )}

      {!visible && (
        <div className="mb-4 flex gap-3 rounded-2xl bg-muted p-4 text-[14px]">
          <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>{c.hidden}</p>
        </div>
      )}

      <ol className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
        {members.map((m, i) => {
          const promoteZone = scope === "league" && m.rank <= league.promote;
          const relegateZone = scope === "league" && m.rank > members.length - league.relegate;
          const showDividerUp = scope === "league" && m.rank === 1;
          const zoneEnd = scope === "league" && m.rank === league.promote + 1;
          const showDividerDown = scope === "league" && m.rank === members.length - league.relegate + 1;
          const school = m.schoolId ? schoolById.get(m.schoolId) : undefined;
          return (
            <li key={`${m.studentId}-${i}`}>
              {showDividerUp && <ZoneLabel tone="up" label={c.promote} />}
              {showDividerDown && <ZoneLabel tone="down" label={c.relegate} />}
              <motion.div layout className={cn("flex items-center gap-3 border-t px-3.5 py-2.5", zoneEnd && "border-t-2 border-dashed border-primary/40", m.isYou && "bg-brand-soft")}>
                <span className={cn("num w-7 text-center text-[15px] font-semibold", promoteZone && "text-primary", relegateZone && "text-coral")}>{fmt.num(m.rank)}</span>
                <UserAvatar seed={m.avatarSeed} name={m.displayName} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {m.isYou && !visible ? `${m.displayName} (${c.you})` : m.displayName}
                    {m.isYou && visible && <span className="ml-1 text-[12px] text-primary">({c.you})</span>}
                  </span>
                  {school && <span className="block truncate text-[12.5px] text-muted-foreground">{bi(school.name)}</span>}
                </span>
                <span className="num text-right">
                  <span className="block font-semibold">{fmt.num(m.xp)}</span>
                  <span className="block text-[11px] text-muted-foreground">{c.xp}</span>
                </span>
              </motion.div>
            </li>
          );
        })}
      </ol>

      <label className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
        <span className="text-[15px] font-medium">{c.hideMe}</span>
        <Switch checked={visible} onCheckedChange={(v) => setPrivacy({ showOnLeaderboards: v })} />
      </label>

      <section className="mt-8">
        <h2 className="text-[1.08rem] font-semibold">{c.top3}</h2>
        <p className="mb-4 text-sm text-muted-foreground">{c.top3Sub}</p>
        <div className="grid grid-cols-3 items-end gap-2">
          {[top3[1], top3[0], top3[2]].map((m, i) => {
            const place = i === 1 ? 1 : i === 0 ? 2 : 3;
            return (
              <div key={m.studentId} className="flex flex-col items-center text-center">
                <UserAvatar seed={m.avatarSeed} name={m.displayName} size={place === 1 ? "xl" : "lg"} />
                <p className="mt-1.5 truncate text-[14px] font-semibold">{m.displayName}</p>
                <p className="num text-[12px] text-muted-foreground">{fmt.num(m.xp)} XP</p>
                <div className={cn("mt-2 grid w-full place-items-center rounded-t-2xl", place === 1 ? "h-24 bg-marigold-soft" : place === 2 ? "h-16 bg-muted" : "h-12 bg-coral-soft/70")}>
                  <Emoji3D name={place === 1 ? "1st-place-medal" : place === 2 ? "2nd-place-medal" : "3rd-place-medal"} size={36} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

function ZoneLabel({ tone, label }: { tone: "up" | "down"; label: string }) {
  return (
    <div className={cn("flex items-center gap-1.5 border-t px-3.5 py-1.5 text-[12px] font-medium", tone === "up" ? "bg-brand-soft/60 text-brand-ink" : "bg-coral-soft/60 text-coral-ink")}>
      {tone === "up" ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
      {label}
    </div>
  );
}
