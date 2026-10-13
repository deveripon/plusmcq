import type { Metadata } from "next";
import type { Question } from "@plusmcq/contracts";
import { getCopy } from "@/i18n/get-copy";
import { api } from "@/services";
import { authCopy } from "@/features/auth/copy";
import { AuthFrame } from "@/features/auth/auth-frame";
import { OnboardingFlow } from "@/features/auth/onboarding-flow";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(authCopy)).welcome };
}

const POOLS: Record<string, string[]> = {
  c910: ["phy-001", "chem-001", "math-001"],
  c8: ["c8-sci-001", "c8-math-001", "c8-sci-002"],
  c6: ["c6-math-001", "c6-sci-001", "c8-math-002"],
  c5: ["c5-sci-001", "c5-math-001", "c6-sci-001"],
};
const WIN: Record<string, string> = { c910: "phy-002", c8: "c8-math-002", c6: "c6-sci-001", c5: "c5-math-001" };

export default async function StartPage() {
  const c = await getCopy(authCopy);
  const placement: Record<string, Question[]> = {};
  const firstWin: Record<string, Question> = {};
  for (const [k, ids] of Object.entries(POOLS)) placement[k] = await api.questions.byIds(ids);
  for (const [k, id] of Object.entries(WIN)) {
    const q = await api.questions.get(id);
    if (q) firstWin[k] = q;
  }
  return (
    <AuthFrame pitch={[c.pitch1, c.pitch2, c.pitch3]}>
      <OnboardingFlow placement={placement} firstWin={firstWin} />
    </AuthFrame>
  );
}
