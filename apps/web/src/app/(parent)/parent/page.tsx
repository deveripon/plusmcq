import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { parentCopy } from "@/features/parent/copy";
import { ParentHome } from "@/features/parent/parent-home";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(parentCopy)).homeTitle };
}

export default async function ParentPage() {
  const [guardian, kids] = await Promise.all([api.account.guardian(), api.account.children()]);
  return (
    <Screen>
      <ParentHome guardian={guardian} kids={kids} />
    </Screen>
  );
}
