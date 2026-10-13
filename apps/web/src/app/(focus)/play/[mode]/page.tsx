import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBi } from "@/i18n/get-copy";
import { api } from "@/services";
import { seeded } from "@/lib/random";
import { GamePlayer } from "@/features/play/game-player";
import { ParentGate } from "@/features/shell/parent-gate";

type Props = PageProps<"/play/[mode]">;

async function load(id: string) {
  const modes = await api.game.modes();
  const mode = modes.find((m) => m.id === id && m.id !== "boss");
  return mode;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { mode: id } = await props.params;
  const [mode, bi] = await Promise.all([load(id), getBi()]);
  return { title: mode ? bi(mode.name) : undefined };
}

export default async function GamePage(props: Props) {
  const { mode: id } = await props.params;
  const mode = await load(id);
  if (!mode) notFound();
  const me = await api.account.me();
  const subjects = (await api.catalog.subjectsFor(me.classLevel, me.group)).map((s) => s.id);
  // Single-answer questions only: games move fast, stem sets need reading time.
  const pool = (await api.questions.search({ verified: true, version: me.version })).filter((q) => subjects.includes(q.subjectId) && q.format !== "stem");
  const deck = seeded(`${id}-${new Date().toISOString().slice(0, 13)}`).shuffle(pool);
  return (
    <ParentGate feature="practice" back="/play">
      <GamePlayer mode={mode} pool={deck} />
    </ParentGate>
  );
}
