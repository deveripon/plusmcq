import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { QuestionTag } from "@plusmcq/contracts";
import { api, type PracticeMode } from "@/services";
import { getBi } from "@/i18n/get-copy";
import { PracticePlayer } from "@/features/practice/practice-player";

const MODES: PracticeMode[] = ["chapter", "topic", "quick", "tag", "board", "weak", "review", "mistakes", "daily", "similar"];
const list = (v: string | string[] | undefined) => (typeof v === "string" && v ? v.split(",") : undefined);

type Props = PageProps<"/practice/[mode]/[[...id]]">;

async function load(props: Props) {
  const { mode: raw, id } = await props.params;
  const sp = await props.searchParams;
  const mode = (raw === "set" ? "custom" : raw) as PracticeMode;
  if (!MODES.includes(mode) && mode !== "custom") notFound();
  const count = Math.min(50, Math.max(5, Number(sp.n) || 10));
  const set = await api.questions.practiceSet({
    mode,
    id: id?.[0],
    count,
    version: sp.v === "en" ? "en" : undefined,
    subjectIds: list(sp.s),
    chapterIds: list(sp.c),
    tags: list(sp.t) as QuestionTag[] | undefined,
    difficulty: list(sp.d) as ("easy" | "medium" | "hard")[] | undefined,
    boardsOnly: sp.b === "1",
  });
  const key = mode === "custom" ? `custom:${[sp.s, sp.c, sp.t, sp.d, sp.n, sp.b].join("|")}` : `${mode}:${id?.[0] ?? ""}`;
  return { set, key };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { set } = await load(props);
  const bi = await getBi();
  return { title: bi(set.title) };
}

export default async function PracticePage(props: Props) {
  const { set, key } = await load(props);
  return <PracticePlayer set={set} sessionKey={key} />;
}
