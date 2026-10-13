import { cn } from "@/lib/utils";

/**
 * The mark is a filled OMR bubble with a plus knocked out of it:
 * the answer you're sure of, plus one more.
 */
export function LogoMark({ className, title = "PLUS-MCQ" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} role="img" aria-label={title}>
      <circle cx="16" cy="16" r="15" className="fill-primary" />
      <circle cx="16" cy="16" r="15" fill="none" className="stroke-brand-ink/25" strokeWidth="1" />
      <path d="M14 8.5h4v5.5h5.5v4H18v5.5h-4V18H8.5v-4H14z" className="fill-primary-foreground" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight whitespace-nowrap", className)}>
      <LogoMark className="size-7" />
      <span className="display-tight text-[1.15rem] leading-none">
        PLUS<span className="text-primary">-</span>MCQ
      </span>
    </span>
  );
}
