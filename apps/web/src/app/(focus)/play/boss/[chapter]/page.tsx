import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBi } from "@/i18n/get-copy";
import { api } from "@/services";
import { GamePlayer } from "@/features/play/game-player";
import { ParentGate } from "@/features/shell/parent-gate";

type Props = PageProps<"/play/boss/[chapter]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { chapter } = await props.params;
  const [ch, bi] = await Promise.all([api.catalog.chapter(chapter), getBi()]);
  return { title: ch ? bi(ch.name) : undefined };
}

/** GMD-03: the hardest questions of one chapter, topped up from the rest of the subject. */
export default async function BossPage(props: Props) {
  const { chapter: chapterId } = await props.params;
  const [chapter, modes, bi, me] = await Promise.all([api.catalog.chapter(chapterId), api.game.modes(), getBi(), api.account.me()]);
  const mode = modes.find((m) => m.id === "boss");
  if (!chapter || !mode) notFound();
  const rank = { hard: 0, medium: 1, easy: 2 } as const;
  const inChapter = (await api.questions.search({ chapterId, verified: true, version: me.version })).filter((q) => q.format !== "stem");
  const rest = (await api.questions.search({ subjectId: chapter.subjectId, verified: true, version: me.version })).filter((q) => q.chapterId !== chapterId && q.format !== "stem");
  const pool = [...inChapter.sort((a, b) => rank[a.difficulty] - rank[b.difficulty]), ...rest.sort((a, b) => rank[a.difficulty] - rank[b.difficulty])].slice(0, mode.questions ?? 15);
  return (
    <ParentGate feature="practice" back="/play">
      <GamePlayer mode={mode} pool={pool} subtitle={bi(chapter.name)} chapterId={chapterId} />
    </ParentGate>
  );
}
