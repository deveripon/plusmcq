"use client";

import { LanguageToggle, ThemeToggle } from "@/components/app/prefs-controls";
import { useCopy } from "@/i18n/use-copy";
import type { DemoRole } from "@/stores/account-store";
import { SurfaceSwitcher } from "./surface-switcher";
import { shellCopy } from "./copy";

export function RailFooter({ role }: { role: DemoRole }) {
  const c = useCopy(shellCopy);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-1">
        <LanguageToggle className="flex-[3]" />
        <ThemeToggle compact className="flex-[2]" labels={{ light: c.light, dark: c.dark, system: c.system }} />
      </div>
      <SurfaceSwitcher current={role} />
    </div>
  );
}
