import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { authCopy } from "@/features/auth/copy";
import { AuthFrame } from "@/features/auth/auth-frame";
import { OnboardingFlow } from "@/features/auth/onboarding-flow";
import { GuardianOnboarding, InstitutionOnboarding } from "@/features/auth/role-onboarding";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(authCopy)).welcome };
}

/** Sign-up for a new number or Google account: /start?as=student | guardian | teacher. */
export default async function StartPage({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const [c, { as }] = await Promise.all([getCopy(authCopy), searchParams]);
  return (
    <AuthFrame pitch={[c.pitch1, c.pitch2, c.pitch3]}>
      {as === "guardian" ? <GuardianOnboarding /> : as === "teacher" ? <InstitutionOnboarding /> : <OnboardingFlow />}
    </AuthFrame>
  );
}
