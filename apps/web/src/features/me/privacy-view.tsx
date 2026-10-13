"use client";

import { toast } from "sonner";
import { Check, Download, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { Segmented } from "@/components/shared/segmented";
import { useCopy } from "@/i18n/use-copy";
import { useAccount } from "@/stores/account-store";
import { accountCopy } from "./account-copy";

/** PRV-02…05: private by default, no ads, no open chat, export and delete. */
export function PrivacyView() {
  const c = useCopy(accountCopy);
  const privacy = useAccount((s) => s.privacy);
  const set = useAccount((s) => s.setPrivacy);
  return (
    <div className="space-y-6">
      <ListGroup>
        <ListRow title={c.publicProfile} subtitle={c.publicProfileSub} trailing={<Switch checked={privacy.publicProfile} onCheckedChange={(v) => set({ publicProfile: v })} aria-label={c.publicProfile} />} />
        <ListRow title={c.showOnBoards} subtitle={c.showOnBoardsSub} trailing={<Switch checked={privacy.showOnLeaderboards} onCheckedChange={(v) => set({ showOnLeaderboards: v })} aria-label={c.showOnBoards} />} />
        <ListRow title={c.showSchool} trailing={<Switch checked={privacy.showSchool} onCheckedChange={(v) => set({ showSchool: v })} aria-label={c.showSchool} />} />
        <div className="space-y-3 px-4 py-3.5">
          <p className="text-[15px]">{c.friendRequests}</p>
          <Segmented size="sm" value={privacy.friendRequests} onChange={(v) => set({ friendRequests: v })} options={[{ value: "classmates", label: c.fromClassmates }, { value: "nobody", label: c.fromNobody }]} />
        </div>
      </ListGroup>

      <ListGroup title={c.promises}>
        {[c.noAds, c.noChat, c.guardian, c.minimal].map((p) => (
          <ListRow key={p} leading={<IconTile className="bg-brand-soft text-brand-ink"><Check /></IconTile>} title={<span className="whitespace-normal">{p}</span>} />
        ))}
      </ListGroup>

      <ListGroup title={c.data}>
        <ListRow leading={<IconTile><Download /></IconTile>} title={c.download} subtitle={c.downloadSub} onClick={() => toast.success(c.downloadReady)} />
        <AlertDialog>
          <AlertDialogTrigger className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-muted/60">
            <IconTile className="bg-coral-soft text-coral-ink"><Trash2 /></IconTile>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] text-destructive">{c.delete}</span>
              <span className="block text-[13px] text-muted-foreground">{c.deleteSub}</span>
            </span>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{c.deleteTitle}</AlertDialogTitle>
              <AlertDialogDescription>{c.deleteBody}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={() => toast(c.deleteRequested)}>
                {c.deleteConfirm}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </ListGroup>
    </div>
  );
}
