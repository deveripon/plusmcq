import type { Metadata } from "next";
import { getBi, getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { seeded } from "@/lib/random";
import { battleCopy } from "@/features/play/copy";
import { BattleMatch } from "@/features/play/battle-match";
import { FRIENDS, PEERS, schoolById } from "@/data/people";
import { ParentGate } from "@/features/shell/parent-gate";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(battleCopy)).title };
}

export default async function BattleMatchPage(props: PageProps<"/battle/match">) {
  const sp = await props.searchParams;
  const [bi, me] = await Promise.all([getBi(), api.account.me()]);
  const chapterId = typeof sp.c === "string" ? sp.c : undefined;
  const code = typeof sp.code === "string" ? sp.code.toUpperCase() : undefined;
  const mine = (await api.catalog.subjectsFor(me.classLevel, me.group)).filter((s) => s.mcqMarks > 0);
  const subjectId = typeof sp.s === "string" ? sp.s : mine[0]?.id;
  const salt = new Date().toISOString().slice(0, 16);
  const rng = seeded(`${chapterId ?? subjectId}-${salt}`);
  let pool = (await api.questions.search({ verified: true, version: me.version, chapterId, subjectId: chapterId ? undefined : subjectId })).filter((q) => q.format !== "stem");
  if (pool.length < 7 && chapterId) {
    const ch = await api.catalog.chapter(chapterId);
    pool = [...pool, ...(await api.questions.search({ verified: true, version: me.version, subjectId: ch?.subjectId })).filter((q) => q.format !== "stem" && !pool.includes(q))];
  }
  const questions = rng.shuffle(pool).slice(0, 7);
  // BTL-03: a code opens a friend's room; the code's letters pick which friend made it.
  const friends = PEERS.filter((p) => FRIENDS.includes(p.name));
  const host = code ? friends[[...code].reduce((n, ch) => n + ch.charCodeAt(0), 0) % friends.length] : undefined;
  const peer = host ?? rng.pick(PEERS);
  const school = schoolById.get(peer.school);
  const chapter = chapterId ? await api.catalog.chapter(chapterId) : undefined;
  return (
    <ParentGate feature="battles" back="/play">
    <BattleMatch
      questions={questions}
      subjectId={chapter?.subjectId ?? subjectId ?? questions[0]?.subjectId ?? ""}
      room={code}
      opponent={{ name: peer.name, seed: peer.seed, rating: 1250 + rng.int(0, 180), schoolName: school ? bi(school.name) : undefined }}
      // How long a real opponent takes to turn up in this queue; past 15 seconds the bot is offered (BTL-02).
      waitSeconds={code ? 1 : rng.int(3, 24)}
    />
    </ParentGate>
  );
}
