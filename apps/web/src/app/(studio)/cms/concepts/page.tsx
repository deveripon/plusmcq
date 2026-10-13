import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { studioCopy } from "@/features/studio/copy";
import { ConceptsView } from "@/features/studio/concepts-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(studioCopy)).conceptsTitle };
}

export default async function ConceptsPage() {
  const [c, concepts, questions, subjects] = await Promise.all([getCopy(studioCopy), api.catalog.concepts(), api.questions.search({}), api.catalog.allSubjects()]);
  const linked: Record<string, number> = {};
  for (const concept of concepts) linked[concept.id] = questions.filter((q) => q.topicId === concept.topicId).length;
  return (
    <Screen width="wide">
      <PageHeader title={c.conceptsTitle} subtitle={c.conceptsSub} />
      <ConceptsView concepts={concepts} linked={linked} subjects={subjects} />
    </Screen>
  );
}
