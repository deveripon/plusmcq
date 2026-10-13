import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { adminCopy } from "@/features/admin/copy";
import { UsersView } from "@/features/admin/users-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(adminCopy)).usersTitle };
}

export default async function AdminUsersPage() {
  const [c, users] = await Promise.all([getCopy(adminCopy), api.admin.users()]);
  return (
    <Screen width="wide">
      <PageHeader title={c.usersTitle} subtitle={c.usersSub} />
      <UsersView users={users} />
    </Screen>
  );
}
