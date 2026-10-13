"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ClassLevel, ExamGoal, Group, PlanId, PrivacySettings, Version } from "@plusmcq/contracts";
import { ME } from "@/data/people";
import { NOTIFICATION_PREFS, DOWNLOADS } from "@/data/account";
import { SUBSCRIPTION } from "@/data/billing";
import { persistStorage } from "./storage";

export type DemoRole = "student" | "guardian" | "teacher" | "staff";

export interface ProfileDraft {
  classLevel: ClassLevel;
  group: Group;
  version: Version;
  goal: ExamGoal;
  displayName: string;
  avatarSeed: string;
}

interface AccountState {
  signedIn: boolean;
  role: DemoRole;
  profile: ProfileDraft;
  plan: PlanId;
  planExpiresAt: string;
  trialEndsAt?: string;
  privacy: PrivacySettings;
  notifications: typeof NOTIFICATION_PREFS;
  downloads: string[];
  revokedDevices: string[];
  sharedPhone: boolean;
  sound: boolean;
  haptics: boolean;
  readNotifications: string[];
  battleRating: number;
  /** Approved extra time for exams, in percent (LNG-05). */
  extraTimePct: 0 | 25 | 50;

  signIn: (role: DemoRole) => void;
  signOut: () => void;
  setProfile: (patch: Partial<ProfileDraft>) => void;
  setPrivacy: (patch: Partial<PrivacySettings>) => void;
  setNotifications: (patch: Partial<typeof NOTIFICATION_PREFS>) => void;
  activatePlan: (plan: PlanId, months: number) => void;
  startTrial: (days: number) => void;
  toggleDownload: (chapterId: string) => void;
  revokeDevice: (id: string) => void;
  setSharedPhone: (on: boolean) => void;
  setSound: (on: boolean) => void;
  setHaptics: (on: boolean) => void;
  markRead: (ids: string[]) => void;
  adjustRating: (delta: number) => void;
  setExtraTime: (pct: 0 | 25 | 50) => void;
}

const addMonths = (iso: string, months: number) => {
  const d = new Date(Math.max(Date.parse(iso), Date.now()));
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
};

export const useAccount = create<AccountState>()(
  persist(
    (set) => ({
      signedIn: true,
      role: "student",
      profile: { classLevel: ME.classLevel, group: ME.group, version: ME.version, goal: ME.goal, displayName: ME.displayName, avatarSeed: ME.avatarSeed },
      plan: SUBSCRIPTION.plan,
      planExpiresAt: SUBSCRIPTION.expiresAt,
      privacy: ME.privacy,
      notifications: NOTIFICATION_PREFS,
      downloads: DOWNLOADS.map((d) => d.chapterId),
      revokedDevices: [],
      sharedPhone: false,
      sound: true,
      haptics: true,
      readNotifications: [],
      battleRating: 1342,
      extraTimePct: 0,

      signIn: (role) => set({ signedIn: true, role }),
      signOut: () => set({ signedIn: false }),
      setProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      setPrivacy: (patch) => set((s) => ({ privacy: { ...s.privacy, ...patch } })),
      setNotifications: (patch) => set((s) => ({ notifications: { ...s.notifications, ...patch } })),
      // Time credit: a new purchase extends from the current expiry, never cuts it short (PAY-05).
      activatePlan: (plan, months) => set((s) => ({ plan, planExpiresAt: addMonths(s.planExpiresAt, months), trialEndsAt: undefined })),
      startTrial: (days) => set({ plan: "plus", trialEndsAt: new Date(Date.now() + days * 86_400_000).toISOString() }),
      toggleDownload: (chapterId) =>
        set((s) => ({ downloads: s.downloads.includes(chapterId) ? s.downloads.filter((c) => c !== chapterId) : [...s.downloads, chapterId] })),
      revokeDevice: (id) => set((s) => ({ revokedDevices: [...s.revokedDevices, id] })),
      setSharedPhone: (on) => set({ sharedPhone: on }),
      setSound: (on) => set({ sound: on }),
      setHaptics: (on) => set({ haptics: on }),
      markRead: (ids) => set((s) => ({ readNotifications: Array.from(new Set([...s.readNotifications, ...ids])) })),
      adjustRating: (delta) => set((s) => ({ battleRating: s.battleRating + delta })),
      setExtraTime: (pct) => set({ extraTimePct: pct }),
    }),
    { name: "plusmcq-account-v1", storage: persistStorage, skipHydration: true, version: 1 },
  ),
);
