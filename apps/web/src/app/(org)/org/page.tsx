import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { Emoji3D } from "@/components/media/emoji-3d";
import { orgCopy } from "@/features/org/copy";
import { OrgOverview } from "@/features/org/org-overview";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).overview };
}

export default async function OrgHome() {
  const [org, batches, assignments, invoices, students, teachers, session] = await Promise.all([api.org.org(), api.org.batches(), api.org.assignments(), api.org.invoices(), api.org.students(), api.org.teachers(), api.account.session()]);
  return (
    <Screen width="wide">
      <PageHeader title={org.name} subtitle={`${org.area}, ${org.district}`} actions={<Emoji3D name="school" size={48} />} />
      <OrgOverview org={org} batches={batches} students={students} assignments={assignments} invoice={invoices[0]} teachers={teachers.length} createdAt={session.fresh ? session.createdAt : undefined} />
    </Screen>
  );
}
