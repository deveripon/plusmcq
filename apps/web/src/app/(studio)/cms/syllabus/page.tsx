import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { studioCopy } from "@/features/studio/copy";
import { SyllabusView } from "@/features/studio/syllabus-view";
import { loadSyllabus } from "@/features/studio/load";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(studioCopy)).syllabusTitle };
}

export default async function SyllabusPage() {
  const [c, tree, editions] = await Promise.all([getCopy(studioCopy), loadSyllabus(), api.studio.editions()]);
  const chapterCount = (id: string) => tree.chapters.filter((ch) => ch.subjectId === id).length;
  const subjects = tree.subjects.filter((s) => chapterCount(s.id) > 0).sort((a, b) => chapterCount(b.id) - chapterCount(a.id));
  return (
    <Screen width="wide">
      <PageHeader title={c.syllabusTitle} subtitle={c.syllabusSub} />
      <SyllabusView subjects={subjects} chapters={tree.chapters} topics={tree.topics} editions={editions} />
    </Screen>
  );
}
