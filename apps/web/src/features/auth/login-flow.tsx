"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { UserAvatar } from "@/components/media/user-avatar";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { useAccount, type DemoRole } from "@/stores/account-store";
import { ME, SIBLING } from "@/data/people";
import { authCopy } from "./copy";

const DEMOS: { key: "demoStudent" | "demoNew" | "demoParent" | "demoTeacher" | "demoStaff"; phone: string; role: DemoRole; to: string }[] = [
  { key: "demoStudent", phone: "01711234567", role: "student", to: "/today" },
  { key: "demoNew", phone: "01999000111", role: "student", to: "/start" },
  { key: "demoParent", phone: "01819876543", role: "guardian", to: "/parent" },
  { key: "demoTeacher", phone: "01712441022", role: "teacher", to: "/org" },
  { key: "demoStaff", phone: "01700000001", role: "staff", to: "/cms" },
];

type Step = "phone" | "otp" | "profile";

/** ACC-01…06: phone + OTP, Google, stay signed in, shared-phone profiles, resend limits. */
export function LoginFlow() {
  const c = useCopy(authCopy);
  const { fmt } = usePrefs();
  const router = useRouter();
  const signIn = useAccount((s) => s.signIn);
  const setShared = useAccount((s) => s.setSharedPhone);
  const setProfile = useAccount((s) => s.setProfile);
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [stay, setStay] = useState(true);
  const [shared, setSharedLocal] = useState(false);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [sends, setSends] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const digits = phone.replace(/\D/g, "");
  const valid = /^01[3-9]\d{8}$/.test(digits);
  const demo = DEMOS.find((d) => d.phone === digits);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  function send() {
    if (sends >= 3) return;
    setSends((n) => n + 1);
    setCooldown(60);
    setStep("otp");
  }

  function finish() {
    const target = demo ?? DEMOS[0];
    signIn(target.role);
    setShared(shared);
    router.replace(target.to);
  }

  const verifyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(verifyTimer.current), []);

  /** Runs when the sixth digit lands (typed, pasted or filled from the SMS). */
  function verify() {
    setVerifying(true);
    haptic("success");
    verifyTimer.current = setTimeout(() => {
      setVerifying(false);
      if (shared && (demo?.role ?? "student") === "student") setStep("profile");
      else finish();
    }, 700);
  }

  const pretty = digits.length === 11 ? `${digits.slice(0, 5)}-${digits.slice(5, 7)} ${digits.slice(7, 9)} ${digits.slice(9)}` : phone;

  return (
    <AnimatePresence mode="wait">
      {step === "phone" && (
        <motion.div key="phone" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <h1 className="display-tight text-[2rem] leading-tight font-semibold">{c.signInTitle}</h1>
          <p className="mt-2 text-muted-foreground">{c.signInSub}</p>
          <form
            className="mt-7"
            onSubmit={(e) => {
              e.preventDefault();
              if (valid) send();
            }}
          >
            <label className="text-sm font-medium" htmlFor="phone">
              {c.phone}
            </label>
            <div className="mt-1.5 flex h-14 items-center rounded-2xl bg-card ring-1 ring-border focus-within:ring-2 focus-within:ring-primary">
              <span className="num border-r px-4 text-[17px] text-muted-foreground">+৮৮০</span>
              <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d -]/g, "").slice(0, 14))} inputMode="numeric" autoComplete="tel-national" placeholder="01XXX-XXXXXX" className="num h-full flex-1 bg-transparent px-4 text-[18px] tracking-wide outline-none" />
            </div>
            {phone && !valid && digits.length >= 11 && <p className="mt-1.5 text-[13px] text-destructive">{c.invalid}</p>}
            <label className="mt-4 flex items-center gap-2.5 text-[14.5px]">
              <Checkbox checked={stay} onCheckedChange={(v) => setStay(Boolean(v))} />
              {c.stay}
            </label>
            <label className="mt-3 flex items-start gap-2.5 text-[14.5px]">
              <Checkbox checked={shared} onCheckedChange={(v) => setSharedLocal(Boolean(v))} className="mt-0.5" />
              <span>
                {c.shared}
                <span className="block text-[12.5px] text-muted-foreground">{c.sharedSub}</span>
              </span>
            </label>
            <Button type="submit" size="xl" className="mt-6 w-full" disabled={!valid}>
              {c.continue}
            </Button>
          </form>
          <div className="my-5 flex items-center gap-3 text-[13px] text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            {c.or}
            <span className="h-px flex-1 bg-border" />
          </div>
          <Button variant="outline" size="xl" className="w-full" onClick={() => { setPhone(DEMOS[0].phone); finish(); }}>
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
              <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
              <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1a6.4 6.4 0 0 1-6-4.4H2.3v2.8A11 11 0 0 0 12 23z" />
              <path fill="#FBBC05" d="M6 14.3a6.6 6.6 0 0 1 0-4.2V7.3H2.3a11 11 0 0 0 0 9.8L6 14.3z" />
              <path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.6l3.1-3.1A11 11 0 0 0 2.3 7.3L6 10.1a6.4 6.4 0 0 1 6-4.7z" />
            </svg>
            {c.google}
          </Button>
          <div className="mt-8 rounded-2xl bg-muted/60 p-4">
            <p className="text-[13px] font-semibold">{c.demo}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEMOS.map((d) => (
                <button key={d.key} type="button" onClick={() => setPhone(d.phone)} className="rounded-full bg-card px-3 py-1.5 text-[13px] ring-1 ring-border hover:ring-primary">
                  {c[d.key]}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-6 text-center text-[12px] text-muted-foreground">{c.terms}</p>
        </motion.div>
      )}

      {step === "otp" && (
        <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <button type="button" onClick={() => { setStep("phone"); setOtp(""); }} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            <ArrowLeft className="size-4" />
            {c.changeNumber}
          </button>
          <h1 className="display-tight text-[2rem] leading-tight font-semibold">{c.otpTitle}</h1>
          <p className="num mt-2 text-muted-foreground">{fill(c.otpSub, { phone: pretty })}</p>
          <div className="mt-7 flex justify-center">
            <InputOTP maxLength={6} value={otp} onChange={setOtp} onComplete={verify} autoFocus inputMode="numeric" autoComplete="one-time-code" disabled={verifying}>
              <InputOTPGroup className="gap-2">
                {Array.from({ length: 6 }, (_, i) => (
                  <InputOTPSlot key={i} index={i} className="num size-12 rounded-xl border text-xl first:rounded-xl last:rounded-xl sm:size-14" />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <p className="mt-3 text-center text-[13px] text-muted-foreground">{c.demoOtp}</p>
          <div className="mt-6 text-center">
            {verifying ? (
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                {c.verifying}
              </span>
            ) : sends >= 3 && cooldown <= 0 ? (
              <p className="text-[13.5px] text-marigold-ink">{c.tooMany}</p>
            ) : cooldown > 0 ? (
              <span className="num text-sm text-muted-foreground">{fill(c.resendIn, { t: fmt.clock(cooldown) })}</span>
            ) : (
              <button type="button" className="text-sm font-semibold text-primary" onClick={() => { send(); toast(c.resent); }}>
                {c.resend}
              </button>
            )}
          </div>
        </motion.div>
      )}

      {step === "profile" && (
        <motion.div key="profile" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
          <h1 className="display-tight text-center text-[2rem] font-semibold">{c.whoStudying}</h1>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[ME, SIBLING].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setProfile({ displayName: s.displayName, avatarSeed: s.avatarSeed, classLevel: s.classLevel, group: s.group, version: s.version, goal: s.goal });
                  finish();
                }}
                className="pressable flex flex-col items-center gap-2 rounded-3xl p-3 hover:bg-muted"
              >
                <UserAvatar seed={s.avatarSeed} name={s.displayName} size="xl" />
                <span className="font-semibold">{s.displayName}</span>
              </button>
            ))}
            <button type="button" onClick={() => router.push("/start")} className="pressable flex flex-col items-center gap-2 rounded-3xl p-3 hover:bg-muted">
              <span className="grid size-20 place-items-center rounded-full border-2 border-dashed border-border">
                <Plus className="size-7 text-muted-foreground" />
              </span>
              <span className="text-sm text-muted-foreground">{c.addProfile}</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
