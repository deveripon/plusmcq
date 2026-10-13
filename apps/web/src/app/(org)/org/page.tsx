import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { Emoji3D } from "@/components/media/emoji-3d";
import { orgCopy } from "@/features/org/copy";
import { OrgOverview } from "@/features/org/org-overview";
import { ORG_STUDENTS } from "@/data/institution";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(orgCopy)).overview };
}

export default async function OrgHome() {
  const [org, batches, assignments, invoices] = await Promise.all([api.org.org(), api.org.batches(), api.org.assignments(), api.org.invoices()]);
  return (
    <Screen width="wide">
      <PageHeader title={org.name} subtitle={`${org.area}, ${org.district}`} actions={<Emoji3D name="school" size={48} />} />
      <OrgOverview org={org} batches={batches} students={ORG_STUDENTS} assignments={assignments} invoice={invoices[0]} />
    </Screen>
  );
}
