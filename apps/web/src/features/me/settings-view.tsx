"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BellRing, Download, LogOut, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { ListGroup, ListRow, IconTile } from "@/components/shared/list";
import { Segmented } from "@/components/shared/segmented";
import { LanguageToggle, ThemeToggle } from "@/components/app/prefs-controls";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { settingsCopy } from "./settings-copy";
import { useClientValue } from "@/hooks/use-hydrated";
import { useMediaQuery } from "@/hooks/use-media-query";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** LNG-01…05, NTF-01…05, PRV-06, OFF-02, OFF-04, OFF-05 in one settings screen. */
export function SettingsView() {
  const c = useCopy(settingsCopy);
  const router = useRouter();
  const { prefs, setPrefs, fmt } = usePrefs();
  const n = useAccount((s) => s.notifications);
  const setN = useAccount((s) => s.setNotifications);
  const sound = useAccount((s) => s.sound);
  const haptics = useAccount((s) => s.haptics);
  const setSound = useAccount((s) => s.setSound);
  const setHaptics = useAccount((s) => s.setHaptics);
  const extra = useAccount((s) => s.extraTimePct);
  const setExtra = useAccount((s) => s.setExtraTime);
  const signOut = useAccount((s) => s.signOut);
  const browserPermission = useClientValue<NotificationPermission | "unsupported">(() => ("Notification" in window ? Notification.permission : "unsupported"), "default");
  const [asked, setAsked] = useState<NotificationPermission | null>(null);
  const permission = asked ?? browserPermission;
  const standalone = useMediaQuery("(display-mode: standalone)");
  const [installEvent, setInstallEvent] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const sw = (on: boolean, set: (v: boolean) => void, label: string) => <Switch checked={on} onCheckedChange={(v) => { set(v); toast(c.saved, { duration: 1200 }); }} aria-label={label} />;

  return (
    <div className="space-y-6 pb-6">
      <ListGroup title={c.language}>
        <div className="space-y-3 px-4 py-3.5">
          <p className="text-[15px]">{c.appLanguage}</p>
          <LanguageToggle />
        </div>
        <div className="space-y-3 px-4 py-3.5">
          <p className="text-[15px]">{c.digits}</p>
          <Segmented size="sm" value={prefs.digits} onChange={(v) => setPrefs({ digits: v })} options={[{ value: "bn", label: c.digitsBn }, { value: "latn", label: c.digitsLatn }]} />
        </div>
        <div className="px-4 py-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[15px]">{c.textSize}</p>
            <span className="num text-sm text-muted-foreground">{fmt.pct(prefs.textScale)}</span>
          </div>
          <Slider className="mt-4" value={[prefs.textScale]} min={0.9} max={1.3} step={0.05} onValueChange={([v]) => setPrefs({ textScale: Math.round(v * 100) / 100 })} aria-label={c.textSize} />
          <p className="mt-3 rounded-xl bg-paper px-3 py-2 font-paper ring-1 ring-paper-line">{c.textSample}</p>
        </div>
        <ListRow title={c.dyslexia} subtitle={c.dyslexiaSub} trailing={sw(prefs.dyslexia, (v) => setPrefs({ dyslexia: v }), c.dyslexia)} />
        <div className="space-y-3 px-4 py-3.5">
          <div>
            <p className="text-[15px]">{c.extraTime}</p>
            <p className="text-[13px] text-muted-foreground">{c.extraTimeSub}</p>
          </div>
          <Segmented size="sm" value={String(extra) as "0" | "25" | "50"} onChange={(v) => setExtra(Number(v) as 0 | 25 | 50)} options={[{ value: "0", label: c.none }, { value: "25", label: `+${fmt.num(25)}%` }, { value: "50", label: `+${fmt.num(50)}%` }]} />
        </div>
      </ListGroup>

      <ListGroup title={c.look}>
        <div className="space-y-3 px-4 py-3.5">
          <p className="text-[15px]">{c.theme}</p>
          <ThemeToggle labels={{ light: c.light, dark: c.dark, system: c.system }} />
        </div>
        <ListRow title={c.reduceMotion} trailing={sw(prefs.reduceMotion, (v) => setPrefs({ reduceMotion: v }), c.reduceMotion)} />
        <ListRow title={c.sound} trailing={sw(sound, setSound, c.sound)} />
        <ListRow title={c.haptics} trailing={sw(haptics, setHaptics, c.haptics)} />
      </ListGroup>

      <ListGroup title={c.notifications}>
        <ListRow
          leading={<IconTile className="bg-brand-soft text-brand-ink"><BellRing /></IconTile>}
          title={c.push}
          subtitle={permission === "denied" ? c.pushDenied : permission === "unsupported" ? c.pushIos : undefined}
          trailing={
            permission === "granted" ? (
              <span className="text-sm font-medium text-primary">{c.pushOn}</span>
            ) : permission === "default" ? (
              <Button size="lg" variant="soft" className="rounded-xl" onClick={async () => setAsked(await Notification.requestPermission())}>
                {c.pushEnable}
              </Button>
            ) : null
          }
        />
        <ListRow title={c.streakReminder} subtitle={n.streakReminder.time} trailing={sw(n.streakReminder.on, (v) => setN({ streakReminder: { ...n.streakReminder, on: v } }), c.streakReminder)} />
        <ListRow title={c.targetReminder} subtitle={n.targetReminder.time} trailing={sw(n.targetReminder.on, (v) => setN({ targetReminder: { ...n.targetReminder, on: v } }), c.targetReminder)} />
        <ListRow title={c.liveReminder} subtitle={fill(c.liveReminderSub, { n: fmt.num(n.liveReminders.minutesBefore) })} trailing={sw(n.liveReminders.on, (v) => setN({ liveReminders: { ...n.liveReminders, on: v } }), c.liveReminder)} />
        <ListRow title={c.resultAlerts} trailing={sw(n.resultAlerts, (v) => setN({ resultAlerts: v }), c.resultAlerts)} />
        <ListRow title={c.reviewDue} trailing={sw(n.reviewDue, (v) => setN({ reviewDue: v }), c.reviewDue)} />
        <ListRow title={c.battleInvites} trailing={sw(n.battleInvites, (v) => setN({ battleInvites: v }), c.battleInvites)} />
        <ListRow title={c.quietHours} subtitle={fill(c.quietHoursSub, { from: n.quietHours.from, to: n.quietHours.to })} trailing={sw(n.quietHours.on, (v) => setN({ quietHours: { ...n.quietHours, on: v } }), c.quietHours)} />
        <ListRow title={c.sms} trailing={sw(n.channels.sms, (v) => setN({ channels: { ...n.channels, sms: v } }), c.sms)} />
      </ListGroup>

      <ListGroup title={c.healthy}>
        <ListRow title={c.breakAfter} subtitle={fill(c.breakAfterSub, { n: fmt.num(n.healthyUse.breakAfterMinutes) })} trailing={sw(n.healthyUse.breakAfterMinutes > 0, (v) => setN({ healthyUse: { ...n.healthyUse, breakAfterMinutes: v ? 45 : 0 } }), c.breakAfter)} />
        <div className="px-4 py-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[15px]">{c.dailyCap}</p>
            <span className="num text-sm text-muted-foreground">{fmt.duration(n.healthyUse.dailyCapMinutes * 60)}</span>
          </div>
          <p className="text-[13px] text-muted-foreground">{fill(c.dailyCapSub, { n: fmt.num(n.healthyUse.dailyCapMinutes) })}</p>
          <Slider className="mt-4" value={[n.healthyUse.dailyCapMinutes]} min={30} max={240} step={15} onValueChange={([v]) => setN({ healthyUse: { ...n.healthyUse, dailyCapMinutes: v } })} aria-label={c.dailyCap} />
        </div>
      </ListGroup>

      <ListGroup title={c.data}>
        <ListRow title={c.dataSaver} subtitle={c.dataSaverSub} trailing={sw(prefs.dataSaver, (v) => setPrefs({ dataSaver: v }), c.dataSaver)} />
        <ListRow
          leading={<IconTile><Download /></IconTile>}
          title={c.install}
          subtitle={standalone ? c.installed : installEvent ? c.installSub : c.installHow}
          onClick={installEvent ? async () => { await installEvent.prompt(); setInstallEvent(null); } : undefined}
        />
        <ListRow leading={<IconTile><Smartphone /></IconTile>} title={c.playStore} subtitle={c.playStoreSub} href="https://play.google.com/store" chevron />
      </ListGroup>

      <Button
        variant="destructive"
        size="xl"
        className="w-full"
        onClick={() => {
          signOut();
          router.push("/login");
        }}
      >
        <LogOut />
        {c.signOut}
      </Button>
      <p className="num text-center text-[12px] text-muted-foreground">{fill(c.version, { v: "1.0.0" })}</p>
    </div>
  );
}
