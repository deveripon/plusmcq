import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { adminCopy } from "@/features/admin/copy";
import { SupportView } from "@/features/admin/support-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(adminCopy)).supportTitle };
}

export default async function AdminSupportPage() {
  const [c, tickets, macros] = await Promise.all([getCopy(adminCopy), api.admin.tickets(), api.admin.macros()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.supportTitle} subtitle={c.supportSub} />
      <SupportView tickets={tickets} macros={macros} />
    </Screen>
  );
}
