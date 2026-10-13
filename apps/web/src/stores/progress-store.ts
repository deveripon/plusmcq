"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MIN_ANSWER_MS, XP_BY_DIFFICULTY, type Question, type ProblemReportReason } from "@plusmcq/contracts";
import { BOOKMARKS, DAILY_TARGET, MISTAKES, STREAK, XP_THIS_WEEK, XP_TOTAL } from "@/data/progress";
import { persistStorage } from "./storage";

export interface AnswerRecord {
  choice: number | null;
  correct: boolean;
  ms: number;
  at: string;
  mode: string;
}

export interface AnswerOutcome {
  correct: boolean;
  xp: number;
  /** True when the answer was too fast to earn XP (XPL-02). */
  tooFast: boolean;
  firstTimeToday: boolean;
}

interface ProgressState {
  xp: number;
  xpWeek: number;
  todayDone: number;
  todayTarget: number;
  streak: number;
  longestStreak: number;
  freezes: number;
  streakSecuredToday: boolean;
  attempts: Record<string, AnswerRecord[]>;
  mistakes: Record<string, { choice: number; timesWrong: number; at: string; resolved: boolean }>;
  bookmarks: Record<string, { savedAt: string; note?: string }>;
  reports: { questionId: string; reason: ProblemReportReason; note?: string; at: string }[];
  helpful: Record<string, "up" | "down">;
  dailyChallengeDoneOn?: string;
  pausedDays: string[];

  recordAnswer: (q: Question, choice: number | null, ms: number, mode: string, multiplier?: number) => AnswerOutcome;
  awardBonus: (xp: number) => void;
  toggleBookmark: (questionId: string) => boolean;
  setNote: (questionId: string, note: string) => void;
  report: (questionId: string, reason: ProblemReportReason, note?: string) => void;
  vote: (questionId: string, value: "up" | "down") => void;
  resolveMistake: (questionId: string) => void;
  useFreeze: () => boolean;
  repairStreak: () => void;
  setTarget: (n: number) => void;
  completeDailyChallenge: (date: string) => void;
  setPausedDays: (days: string[]) => void;
}

const seedMistakes = Object.fromEntries(MISTAKES.map((m) => [m.questionId, { choice: m.choice, timesWrong: m.timesWrong, at: m.lastWrongAt, resolved: m.resolved }]));
const seedBookmarks = Object.fromEntries(BOOKMARKS.map((b) => [b.questionId, { savedAt: b.savedAt, note: b.note }]));

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      xp: XP_TOTAL,
      xpWeek: XP_THIS_WEEK,
      todayDone: DAILY_TARGET.done,
      todayTarget: DAILY_TARGET.questions,
      streak: STREAK.current,
      longestStreak: STREAK.longest,
      freezes: STREAK.freezes,
      streakSecuredToday: true,
      attempts: {},
      mistakes: seedMistakes,
      bookmarks: seedBookmarks,
      reports: [],
      helpful: {},
      pausedDays: [],

      recordAnswer: (q, choice, ms, mode, multiplier = 1) => {
        const correct = choice === q.answer;
        const tooFast = ms < MIN_ANSWER_MS;
        const previous = get().attempts[q.id] ?? [];
        // XP only for the first correct answer to a question each day (anti-farming, XPL-02).
        const today = new Date().toISOString().slice(0, 10);
        const answeredToday = previous.some((a) => a.correct && a.at.startsWith(today));
        const xp = correct && !tooFast && !answeredToday ? Math.round(XP_BY_DIFFICULTY[q.difficulty] * multiplier) : 0;
        const record: AnswerRecord = { choice, correct, ms, at: new Date().toISOString(), mode };
        set((s) => {
          const mistakes = { ...s.mistakes };
          if (!correct && choice !== null) {
            const m = mistakes[q.id];
            mistakes[q.id] = { choice, timesWrong: (m?.timesWrong ?? 0) + 1, at: record.at, resolved: false };
          } else if (correct && mistakes[q.id] && mode !== "exam") {
            mistakes[q.id] = { ...mistakes[q.id], resolved: true };
          }
          return {
            attempts: { ...s.attempts, [q.id]: [...previous.slice(-4), record] },
            xp: s.xp + xp,
            xpWeek: s.xpWeek + xp,
            todayDone: s.todayDone + 1,
            mistakes,
          };
        });
        return { correct, xp, tooFast, firstTimeToday: !answeredToday };
      },
      awardBonus: (xp) => set((s) => ({ xp: s.xp + xp, xpWeek: s.xpWeek + xp })),
      toggleBookmark: (questionId) => {
        const exists = Boolean(get().bookmarks[questionId]);
        set((s) => {
          const next = { ...s.bookmarks };
          if (exists) delete next[questionId];
          else next[questionId] = { savedAt: new Date().toISOString() };
          return { bookmarks: next };
        });
        return !exists;
      },
      setNote: (questionId, note) =>
        set((s) => ({ bookmarks: { ...s.bookmarks, [questionId]: { savedAt: s.bookmarks[questionId]?.savedAt ?? new Date().toISOString(), note: note.trim() || undefined } } })),
      report: (questionId, reason, note) => set((s) => ({ reports: [...s.reports, { questionId, reason, note, at: new Date().toISOString() }] })),
      vote: (questionId, value) => set((s) => ({ helpful: { ...s.helpful, [questionId]: value } })),
      resolveMistake: (questionId) =>
        set((s) => (s.mistakes[questionId] ? { mistakes: { ...s.mistakes, [questionId]: { ...s.mistakes[questionId], resolved: true } } } : s)),
      useFreeze: () => {
        if (get().freezes < 1) return false;
        set((s) => ({ freezes: s.freezes - 1 }));
        return true;
      },
      repairStreak: () => set((s) => ({ streak: s.streak + 1, xp: Math.max(0, s.xp - 200) })),
      setTarget: (n) => set({ todayTarget: n }),
      completeDailyChallenge: (date) => set({ dailyChallengeDoneOn: date }),
      setPausedDays: (days) => set({ pausedDays: days }),
    }),
    { name: "plusmcq-progress-v1", storage: persistStorage, skipHydration: true, version: 1 },
  ),
);
