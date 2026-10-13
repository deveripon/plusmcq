import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { siteCopy } from "@/features/site/copy";
import { HelpCenter } from "@/features/site/help-center";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(siteCopy)).navHelp };
}

export default async function HelpPage() {
  const c = await getCopy(siteCopy);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="display-tight text-[2.4rem] font-semibold">{c.helpTitle}</h1>
      <HelpCenter />
    </div>
  );
}
