"use client";

import { AnimatePresence, motion } from "motion/react";
import { useFormat } from "@/components/providers/prefs-provider";
import { Emoji3D } from "@/components/media/emoji-3d";
import { TabLink } from "@/components/shared/nav-link";
import { useCopy } from "@/i18n/use-copy";
import { useProgress } from "@/stores/progress-store";
import { shellCopy } from "./copy";

/** Streak and XP in the top bar. Numbers roll when they change. */
export function StreakChip() {
  const streak = useProgress((s) => s.streak);
  const xp = useProgress((s) => s.xp);
  const fmt = useFormat();
  const c = useCopy(shellCopy);
  return (
    <TabLink href="/today" className="flex h-9 items-center gap-2.5 rounded-full bg-muted/70 pr-3 pl-1.5 whitespace-nowrap text-sm font-semibold hover:bg-muted" aria-label={`${fmt.num(streak)} ${c.streakDays}, ${fmt.num(xp)} XP`}>
      <span className="flex items-center gap-0.5">
        <Emoji3D name="fire" size={24} />
        <Roll value={fmt.num(streak)} />
      </span>
      <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />
      <span className="hidden items-center gap-1 text-marigold-ink sm:flex">
        <Emoji3D name="glowing-star" size={20} />
        <Roll value={fmt.compact(xp)} />
      </span>
    </TabLink>
  );
}

function Roll({ value }: { value: string }) {
  return (
    <span className="num relative inline-flex overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-100%", opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 30 }}>
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
