import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCopy } from "@/i18n/get-copy";
import { fill } from "@/i18n/copy";
import { api } from "@/services";
import { Screen } from "@/components/shared/screen";
import { PageHeader } from "@/components/shared/page-header";
import { parentCopy } from "@/features/parent/copy";
import { ChildSummary } from "@/features/parent/child-summary";
import { CHILD_WEEKS } from "@/data/parent";

type Props = PageProps<"/parent/child/[id]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id } = await props.params;
  const [c, kids] = await Promise.all([getCopy(parentCopy), api.account.children()]);
  const child = kids.find((k) => k.id === id);
  return { title: child ? fill(c.childTitle, { name: child.displayName }) : c.homeTitle };
}

export default async function ChildPage(props: Props) {
  const { id } = await props.params;
  const [c, kids] = await Promise.all([getCopy(parentCopy), api.account.children()]);
  const child = kids.find((k) => k.id === id);
  if (!child || !CHILD_WEEKS[id]) notFound();
  return (
    <Screen>
      <PageHeader title={fill(c.childTitle, { name: child.displayName })} subtitle={c.thisWeek} back="/parent" backLabel={c.homeTitle} />
      <ChildSummary child={child} week={CHILD_WEEKS[id]} detailed />
    </Screen>
  );
}
