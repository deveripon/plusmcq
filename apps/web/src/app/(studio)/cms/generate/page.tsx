import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { studioCopy } from "@/features/studio/copy";
import { GeneratorView } from "@/features/studio/generator-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(studioCopy)).genTitle };
}

export default async function GeneratePage() {
  const [c, seeds] = await Promise.all([getCopy(studioCopy), api.questions.search({ verified: true, subjectId: "c910-physics", version: "bn" })]);
  const singles = seeds.filter((q) => q.format === "single");
  return (
    <Screen width="wide">
      <PageHeader title={c.genTitle} />
      <GeneratorView seeds={singles} defaultSeed={(singles.find((q) => q.chapterId === "c910-physics-ch2" && q.tag === "formula") ?? singles[0]).id} />
    </Screen>
  );
}
