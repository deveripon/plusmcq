import type { Bilingual } from "@plusmcq/contracts";
import {
  BarChart3,
  BookOpen,
  BookOpenCheck,
  Building2,
  CalendarRange,
  Camera,
  ClipboardCheck,
  CreditCard,
  FileStack,
  FileUp,
  Gauge,
  GraduationCap,
  House,
  Image as ImageIcon,
  LayoutGrid,
  LifeBuoy,
  ListChecks,
  MessagesSquare,
  Palette,
  PlugZap,
  Printer,
  Radio,
  RotateCcw,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Users,
  UsersRound,
  Wallet,
  Gamepad2,
  Network,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: Bilingual;
  icon: LucideIcon;
  /** Extra path prefixes that keep this item highlighted. */
  match?: string[];
  badge?: "live" | number;
}

export interface NavGroup {
  label?: Bilingual;
  items: NavItem[];
}

const L = (bn: string, en: string): Bilingual => ({ bn, en });

/* ---------------- Student ---------------- */

export const STUDENT_TABS: NavItem[] = [
  { href: "/today", label: L("আজ", "Today"), icon: House, match: ["/review", "/plan", "/progress"] },
  { href: "/learn", label: L("শেখো", "Learn"), icon: BookOpen, match: ["/practice", "/search"] },
  { href: "/exams", label: L("পরীক্ষা", "Exams"), icon: ClipboardCheck, match: ["/exam", "/live", "/boards", "/schools"] },
  { href: "/play", label: L("খেলো", "Play"), icon: Gamepad2, match: ["/battle", "/leaderboard", "/events"] },
  { href: "/me", label: L("আমি", "Me"), icon: UsersRound, match: ["/checkout", "/plans"] },
];

export const STUDENT_NAV: NavGroup[] = [
  {
    items: [
      { href: "/today", label: L("আজ", "Today"), icon: House },
      { href: "/learn", label: L("শেখো", "Learn"), icon: BookOpen, match: ["/practice"] },
      { href: "/review", label: L("রিভিশন", "Review"), icon: RotateCcw },
      { href: "/progress", label: L("অগ্রগতি", "Progress"), icon: BarChart3 },
      { href: "/plan", label: L("পরিকল্পনা", "Plan"), icon: CalendarRange },
    ],
  },
  {
    label: L("পরীক্ষা", "Exams"),
    items: [
      { href: "/exams", label: L("পরীক্ষা কেন্দ্র", "Exam centre"), icon: ClipboardCheck, match: ["/exam/"] },
      { href: "/live", label: L("লাইভ পরীক্ষা", "Live exams"), icon: Radio, badge: "live" },
      { href: "/boards", label: L("বোর্ড প্রশ্ন", "Board questions"), icon: ScrollText },
      { href: "/schools", label: L("স্কুলের প্রশ্ন", "School papers"), icon: Building2 },
    ],
  },
  {
    label: L("খেলা", "Play"),
    items: [
      { href: "/play", label: L("গেম মোড", "Game modes"), icon: Gamepad2 },
      { href: "/battle", label: L("ব্যাটল", "Battle"), icon: Swords },
      { href: "/leaderboard", label: L("লিডারবোর্ড", "Leaderboard"), icon: Trophy },
      { href: "/events", label: L("ইভেন্ট", "Events"), icon: Sparkles },
    ],
  },
  {
    label: L("সাহায্য", "Help"),
    items: [
      { href: "/tutor", label: L("AI টিউটর", "AI tutor"), icon: MessagesSquare },
      { href: "/ask/photo", label: L("ছবি তুলে প্রশ্ন", "Photo doubt"), icon: Camera },
      { href: "/search", label: L("প্রশ্ন খোঁজো", "Search"), icon: Search },
    ],
  },
];

/* ---------------- Guardian ---------------- */

export const PARENT_TABS: NavItem[] = [
  { href: "/parent", label: L("হোম", "Home"), icon: House, match: ["/parent/child"] },
  { href: "/parent/reports", label: L("রিপোর্ট", "Reports"), icon: BarChart3 },
  { href: "/parent/pay", label: L("পেমেন্ট", "Pay"), icon: Wallet },
  { href: "/parent/settings", label: L("সেটিংস", "Settings"), icon: Settings },
];

export const PARENT_NAV: NavGroup[] = [{ items: PARENT_TABS }];

/* ---------------- Institution portal ---------------- */

export const ORG_NAV: NavGroup[] = [
  {
    items: [
      { href: "/org", label: L("ওভারভিউ", "Overview"), icon: LayoutGrid },
      { href: "/org/batches", label: L("ব্যাচ", "Batches"), icon: UsersRound },
      { href: "/org/students", label: L("শিক্ষার্থী", "Students"), icon: GraduationCap },
      { href: "/org/people", label: L("শিক্ষক ও ভূমিকা", "Teachers and roles"), icon: Users },
    ],
  },
  {
    label: L("প্রশ্ন ও পরীক্ষা", "Questions and exams"),
    items: [
      { href: "/org/bank", label: L("প্রশ্নব্যাংক", "Question bank"), icon: BookOpenCheck },
      { href: "/org/papers", label: L("প্রশ্নপত্র ও OMR", "Papers and OMR"), icon: Printer },
      { href: "/org/analytics", label: L("বিশ্লেষণ", "Analytics"), icon: BarChart3 },
    ],
  },
  {
    label: L("প্রতিষ্ঠান", "Institution"),
    items: [
      { href: "/org/billing", label: L("বিলিং", "Billing"), icon: CreditCard },
      { href: "/org/brand", label: L("ব্র্যান্ড ও ডোমেইন", "Brand and domain"), icon: Palette },
      { href: "/org/api", label: L("রেজাল্ট API", "Results API"), icon: PlugZap },
    ],
  },
];

/* ---------------- Content studio and admin ---------------- */

export const STUDIO_NAV: NavGroup[] = [
  {
    label: L("কনটেন্ট", "Content"),
    items: [
      { href: "/cms", label: L("ড্যাশবোর্ড", "Dashboard"), icon: Gauge },
      { href: "/cms/questions", label: L("প্রশ্ন", "Questions"), icon: ListChecks },
      { href: "/cms/review", label: L("রিভিউ কিউ", "Review queue"), icon: ShieldCheck, badge: 14 },
      { href: "/cms/generate", label: L("AI জেনারেটর", "AI generator"), icon: Sparkles },
      { href: "/cms/import", label: L("ইমপোর্ট", "Import"), icon: FileUp },
      { href: "/cms/concepts", label: L("কনসেপ্ট কার্ড", "Concept cards"), icon: FileStack },
      { href: "/cms/syllabus", label: L("সিলেবাস", "Syllabus"), icon: Network },
      { href: "/cms/media", label: L("মিডিয়া", "Media"), icon: ImageIcon },
      { href: "/cms/quality", label: L("মান যাচাই", "Quality"), icon: BarChart3 },
    ],
  },
  {
    label: L("অ্যাডমিন", "Admin"),
    items: [
      { href: "/admin/users", label: L("ব্যবহারকারী", "Users"), icon: Users },
      { href: "/admin/payments", label: L("পেমেন্ট মিলানো", "Payments"), icon: Wallet },
      { href: "/admin/live", label: L("লাইভ কন্ট্রোল রুম", "Live control room"), icon: Radio },
      { href: "/admin/support", label: L("সাপোর্ট", "Support"), icon: LifeBuoy },
      { href: "/admin/audit", label: L("অডিট লগ", "Audit log"), icon: ScrollText },
    ],
  },
];

export function isActive(pathname: string, item: NavItem, exact = false) {
  if (pathname === item.href) return true;
  if (!exact && item.href !== "/" && pathname.startsWith(item.href + "/")) return true;
  return (item.match ?? []).some((m) => pathname === m || pathname.startsWith(m.endsWith("/") ? m : m + "/") || pathname.startsWith(m));
}
