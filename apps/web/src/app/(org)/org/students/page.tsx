import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { StudentsView } from "@/features/org/students-view";
import { ORG_STUDENTS } from "@/data/institution";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).students };
}

export default async function StudentsPage() {
  const [c, batches] = await Promise.all([getCopy(orgCopy), api.org.batches()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.students} subtitle={c.studentsSub} />
      <StudentsView students={ORG_STUDENTS} batches={batches} />
    </Screen>
  );
}
