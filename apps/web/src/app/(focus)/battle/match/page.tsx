import type { Metadata } from "next";
import { getBi, getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { seeded } from "@/lib/random";
import { battleCopy } from "@/features/play/copy";
import { BattleMatch } from "@/features/play/battle-match";
import { PEERS, schoolById } from "@/data/people";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(battleCopy)).title };
}

export default async function BattleMatchPage(props: PageProps<"/battle/match">) {
  const sp = await props.searchParams;
  const [bi, me] = await Promise.all([getBi(), api.account.me()]);
  const chapterId = typeof sp.c === "string" ? sp.c : undefined;
  const subjectId = typeof sp.s === "string" ? sp.s : undefined;
  const salt = new Date().toISOString().slice(0, 16);
  const rng = seeded(`${chapterId ?? subjectId}-${salt}`);
  let pool = (await api.questions.search({ verified: true, version: me.version, chapterId, subjectId: chapterId ? undefined : subjectId ?? "c910-physics" })).filter((q) => q.format !== "stem");
  if (pool.length < 7 && chapterId) {
    const ch = await api.catalog.chapter(chapterId);
    pool = [...pool, ...(await api.questions.search({ verified: true, version: me.version, subjectId: ch?.subjectId })).filter((q) => q.format !== "stem" && !pool.includes(q))];
  }
  const questions = rng.shuffle(pool).slice(0, 7);
  const peer = rng.pick(PEERS);
  const school = schoolById.get(peer.school);
  return <BattleMatch questions={questions} opponent={{ name: peer.name, seed: peer.seed, rating: 1250 + rng.int(0, 180), schoolName: school ? bi(school.name) : undefined }} />;
}
