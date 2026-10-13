"use client";

import { Languages, Moon, Sun, MonitorSmartphone } from "lucide-react";
import { useTheme } from "next-themes";
import { usePrefs } from "@/components/providers/prefs-provider";
import { Segmented } from "@/components/shared/segmented";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/hooks/use-hydrated";

/** বাং / EN switch. Changing language re-renders on the server so dates and digits follow. */
export function LanguageToggle({ className, compact }: { className?: string; compact?: boolean }) {
  const { locale, setLocale, pending } = usePrefs();
  if (compact) {
    return (
      <button
        type="button"
        onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
        disabled={pending}
        className={cn("grid h-9 min-w-9 place-items-center rounded-xl px-2 text-[13px] font-semibold text-foreground/80 hover:bg-muted disabled:opacity-60", className)}
        aria-label={locale === "bn" ? "Switch to English" : "বাংলায় দেখাও"}
      >
        <span className="flex items-center gap-1">
          <Languages className="size-4" aria-hidden />
          {locale === "bn" ? "EN" : "বাং"}
        </span>
      </button>
    );
  }
  return (
    <Segmented
      className={className}
      size="sm"
      ariaLabel="Language"
      value={locale}
      onChange={(v) => setLocale(v)}
      options={[
        { value: "bn", label: "বাংলা" },
        { value: "en", label: "English" },
      ]}
    />
  );
}

export function ThemeToggle({ className, labels, compact }: { className?: string; labels: { light: string; dark: string; system: string }; compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const mounted = useHydrated();
  return (
    <Segmented
      className={className}
      size="sm"
      ariaLabel="Theme"
      value={(mounted ? theme : "system") as "light" | "dark" | "system"}
      onChange={(v) => setTheme(v)}
      options={[
        { value: "light", label: <span className="flex items-center justify-center gap-1.5" title={labels.light}><Sun className="size-3.5" />{compact ? <span className="sr-only">{labels.light}</span> : labels.light}</span> },
        { value: "dark", label: <span className="flex items-center justify-center gap-1.5" title={labels.dark}><Moon className="size-3.5" />{compact ? <span className="sr-only">{labels.dark}</span> : labels.dark}</span> },
        { value: "system", label: <span className="flex items-center justify-center gap-1.5" title={labels.system}><MonitorSmartphone className="size-3.5" />{compact ? <span className="sr-only">{labels.system}</span> : labels.system}</span> },
      ]}
    />
  );
}
