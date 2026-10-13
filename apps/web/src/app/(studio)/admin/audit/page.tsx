import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { adminCopy } from "@/features/admin/copy";
import { AuditView } from "@/features/admin/audit-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(adminCopy)).auditTitle };
}

export default async function AdminAuditPage() {
  const [c, entries] = await Promise.all([getCopy(adminCopy), api.admin.audit()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.auditTitle} subtitle={c.auditSub} />
      <AuditView entries={entries} />
    </Screen>
  );
}
