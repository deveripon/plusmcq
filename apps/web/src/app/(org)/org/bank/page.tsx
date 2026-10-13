import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { orgCopy } from "@/features/org/copy";
import { BankView } from "@/features/org/bank-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).bankTitle };
}

export default async function BankPage() {
  const [c, questions] = await Promise.all([getCopy(orgCopy), api.questions.search({ verified: true, version: "bn" })]);
  const subjectIds = Array.from(new Set(questions.map((q) => q.subjectId)));
  const subjects = (await Promise.all(subjectIds.map((s) => api.catalog.subject(s)))).filter((s): s is NonNullable<typeof s> => Boolean(s));
  return (
    <Screen width="wide">
      <PageHeader title={c.bankTitle} subtitle={c.bankSub} />
      <BankView questions={questions} subjects={subjects} />
    </Screen>
  );
}
