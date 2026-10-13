"use client";

import { toast } from "sonner";
import { Laptop, Smartphone } from "lucide-react";
import type { Device } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { accountCopy } from "./account-copy";

/** ACC-04: see and sign out of devices. */
export function DevicesView({ devices }: { devices: Device[] }) {
  const c = useCopy(accountCopy);
  const { fmt } = usePrefs();
  const revoked = useAccount((s) => s.revokedDevices);
  const revoke = useAccount((s) => s.revokeDevice);
  return (
    <ListGroup footer={c.devicesNote}>
      {devices
        .filter((d) => !revoked.includes(d.id))
        .map((d) => (
          <ListRow
            key={d.id}
            leading={<IconTile>{d.kind === "desktop" ? <Laptop /> : <Smartphone />}</IconTile>}
            title={
              <span className="flex items-center gap-2">
                {d.label}
                {d.current && <Pill tone="brand">{c.thisDevice}</Pill>}
              </span>
            }
            subtitle={
              <span suppressHydrationWarning>
                {d.browser} · {d.city} · {fill(c.lastActive, { t: fmt.relative(d.lastActive) })}
              </span>
            }
            trailing={
              !d.current && (
                <Button
                  size="lg"
                  variant="destructive"
                  className="rounded-xl"
                  onClick={() => {
                    revoke(d.id);
                    toast.success(fill(c.signedOut, { d: d.label }));
                  }}
                >
                  {c.signOutDevice}
                </Button>
              )
            }
          />
        ))}
    </ListGroup>
  );
}
