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
  // "set" with ids is a fixed list (homework, a chapter's mistakes, bookmarks); without ids it is the custom builder.
  const mode = (raw === "set" ? (sp.ids ? "set" : "custom") : raw) as PracticeMode;
  if (!MODES.includes(mode) && mode !== "custom" && mode !== "set") notFound();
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
    questionIds: list(sp.ids),
    topicIds: list(sp.topics),
    board: typeof sp.board === "string" ? (sp.board as never) : undefined,
    year: Number(sp.year) || undefined,
    title: typeof sp.title === "string" ? { bn: sp.title, en: sp.title } : undefined,
    backHref: typeof sp.back === "string" && sp.back.startsWith("/") ? sp.back : undefined,
  });
  const key = mode === "custom" ? `custom:${[sp.s, sp.c, sp.t, sp.d, sp.n, sp.b].join("|")}` : mode === "set" ? `set:${String(sp.ids).slice(0, 120)}` : `${mode}:${id?.[0] ?? ""}${sp.board ? `:${sp.board}:${sp.year ?? ""}` : ""}${sp.topics ? `:${sp.topics}` : ""}${sp.ids ? `:${String(sp.ids).slice(0, 80)}` : ""}`;
  const qs = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : [])));
  const href = `/practice/${raw}${id?.[0] ? `/${id[0]}` : ""}${qs.size ? `?${qs}` : ""}`;
  return { set, key, href, chapterId: mode === "chapter" ? id?.[0] : undefined };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { set } = await load(props);
  const bi = await getBi();
  return { title: bi(set.title) };
}

export default async function PracticePage(props: Props) {
  const [{ set, key, href, chapterId }, me] = await Promise.all([load(props), api.account.me()]);
  return <PracticePlayer set={set} sessionKey={key} seed={me.id} href={href} chapterId={chapterId} />;
}
