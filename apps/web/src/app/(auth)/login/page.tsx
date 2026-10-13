import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { authCopy } from "@/features/auth/copy";
import { AuthFrame } from "@/features/auth/auth-frame";
import { LoginFlow } from "@/features/auth/login-flow";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(authCopy)).welcome };
}

export default async function LoginPage() {
  const c = await getCopy(authCopy);
  return (
    <AuthFrame pitch={[c.pitch1, c.pitch2, c.pitch3]}>
      <LoginFlow />
    </AuthFrame>
  );
}
