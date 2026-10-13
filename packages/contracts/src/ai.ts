import type { ID, ISODateTime, Locale } from "./common";

export type TutorRole = "student" | "tutor" | "system";

export interface TutorMessage {
  id: ID;
  role: TutorRole;
  text: string;
  at: ISODateTime;
  /** Where the answer came from (TUT-04): question, explanation, concept card. */
  grounding?: { kind: "question" | "explanation" | "concept"; id: ID }[];
  /** Arithmetic checked by code before showing (TUT-06). */
  checked?: { expression: string; result: string }[];
  refused?: boolean;
}

export interface TutorThread {
  id: ID;
  questionId?: ID;
  locale: Locale;
  socratic: boolean;
  messages: TutorMessage[];
  usedToday: number;
  dailyLimit: number;
}

export interface PhotoDoubtResult {
  ocrText: string;
  matchedQuestionId?: ID;
  confidence: number;
  steps?: string[];
}

export interface CoachMessage {
  id: ID;
  weekOf: string;
  headline: string;
  body: string;
  actions: { label: string; href: string }[];
}
