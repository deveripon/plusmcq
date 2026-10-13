import type { Bilingual, TutorMessage } from "@plusmcq/contracts";
import { at } from "@/lib/time";

/**
 * Scripted tutor turns for the prototype. In production these come from the tutor API,
 * grounded on our question, explanation and concept card (TUT-04) and checked by code (TUT-06).
 */
export const TUTOR_SEED: TutorMessage[] = [
  {
    id: "tm-1",
    role: "student",
    text: "স্থির অবস্থান থেকে চলা শুরু করলে কেন u = 0 ধরি?",
    at: at(0, "07:42"),
  },
  {
    id: "tm-2",
    role: "tutor",
    text: "‘স্থির অবস্থান’ মানে শুরুর মুহূর্তে বস্তুটি একদম নড়ছে না। আদিবেগ $u$ হলো ঠিক শুরুর মুহূর্তের বেগ, তাই $u = 0$।\n\nএকটা প্রশ্ন দিয়ে যাচাই করো: একটি সাইকেল স্থির অবস্থা থেকে $2\\ \\text{m s}^{-2}$ ত্বরণে $5\\ \\text{s}$ চললে শেষ বেগ কত হবে?",
    at: at(0, "07:42"),
    grounding: [
      { kind: "concept", id: "cc-c910-physics-ch2-t4" },
      { kind: "question", id: "phy-021" },
    ],
    checked: [{ expression: "v = 0 + 2 × 5", result: "10 m/s" }],
  },
];

/** Suggested prompts shown above the composer. */
export const TUTOR_SUGGESTIONS: Bilingual[] = [
  { bn: "এটা আরও সহজ করে বলো", en: "Explain it more simply" },
  { bn: "আমাকে নিজে ভাবতে সাহায্য করো", en: "Help me work it out myself" },
  { bn: "একটা মিলিয়ে দেখার প্রশ্ন দাও", en: "Give me a check question" },
  { bn: "সূত্রটা কোথা থেকে এল?", en: "Where does the formula come from?" },
];

export interface ScriptedReply {
  match: RegExp;
  socratic: Bilingual;
  direct: Bilingual;
  checked?: { expression: string; result: string }[];
  grounding?: TutorMessage["grounding"];
}

export const TUTOR_SCRIPT: ScriptedReply[] = [
  {
    match: /10|১০/,
    socratic: { bn: "একদম ঠিক! $v = u + at = 0 + 2 \\times 5 = 10\\ \\text{m s}^{-1}$। এবার বলো: একই সময়ে সাইকেলটি কত দূর গেল? কোন সূত্রটি লাগবে বলে মনে হয়?", en: "Exactly right! $v = u + at = 0 + 2 \\times 5 = 10\\ \\text{m s}^{-1}$. Now: how far did the bicycle go in that time? Which formula do you think you need?" },
    direct: { bn: "ঠিক বলেছ: $v = 10\\ \\text{m s}^{-1}$। দূরত্ব বের করতে $s = ut + \\tfrac{1}{2}at^2 = 25\\ \\text{m}$।", en: "Correct: $v = 10\\ \\text{m s}^{-1}$. For distance use $s = ut + \\tfrac{1}{2}at^2 = 25\\ \\text{m}$." },
    checked: [{ expression: "0 × 5 + ½ × 2 × 5²", result: "25 m" }],
    grounding: [{ kind: "concept", id: "cc-c910-physics-ch2-t4" }],
  },
  {
    match: /সহজ|simpl/i,
    socratic: { bn: "ধরো তুমি রিকশায় বসে আছ, রিকশা থেমে আছে। চালক প্যাডেল মারা শুরু করলেন। একদম প্রথম মুহূর্তে রিকশার বেগ কত ছিল বলে তোমার মনে হয়?", en: "Imagine you're sitting in a rickshaw that's standing still. The driver starts pedalling. At the very first instant, what was the rickshaw's speed?" },
    direct: { bn: "রিকশা থেমে থাকলে তার বেগ শূন্য। চলা শুরুর ঠিক সেই মুহূর্তের বেগই আদিবেগ, তাই $u = 0$।", en: "A rickshaw standing still has zero speed. The speed at the exact moment it starts is the initial velocity, so $u = 0$." },
    grounding: [{ kind: "explanation", id: "phy-021" }],
  },
  {
    match: /সূত্র|formula|কোথা/i,
    socratic: { bn: "ত্বরণের সংজ্ঞা মনে করো: প্রতি সেকেন্ডে বেগ কতটা বাড়ে। $t$ সেকেন্ডে মোট কতটা বাড়বে? সেটা আদিবেগের সাথে যোগ করলে কী পাও?", en: "Recall the definition of acceleration: how much the velocity grows each second. How much does it grow in $t$ seconds? Add that to the initial velocity, and what do you get?" },
    direct: { bn: "ত্বরণ $a = \\dfrac{v - u}{t}$। দুই পাশে $t$ গুণ করে সাজালে $v = u + at$।", en: "Acceleration $a = \\dfrac{v - u}{t}$. Multiply both sides by $t$ and rearrange: $v = u + at$." },
    grounding: [{ kind: "concept", id: "cc-c910-physics-ch2-t3" }],
  },
];

/** What the tutor says to anything outside study topics (TUT-05). */
export const TUTOR_REFUSAL: Bilingual = {
  bn: "এটা নিয়ে আমি সাহায্য করতে পারি না। আমি শুধু তোমার পাঠ্যবইয়ের প্রশ্ন আর ধারণা নিয়ে কথা বলি। চলো, যে অধ্যায়টা পড়ছিলে সেখানে ফিরি?",
  en: "I can't help with that. I only talk about your textbook questions and ideas. Shall we get back to the chapter you were on?",
};

export const TUTOR_OFFTOPIC = /phone number|address|meet|date|ফোন নম্বর|ঠিকানা|দেখা কর|গেম হ্যাক|hack/i;

/** Photo doubt demo (PHO-01, PHO-02). */
export const PHOTO_DEMO = {
  ocrText: "একটি বস্তু 10 m/s আদিবেগে চলা শুরু করে এবং সুষম ত্বরণে 4 s পর 30 m/s বেগ প্রাপ্ত হয়। বস্তুটির ত্বরণ কত?",
  matchedQuestionId: "phy-021",
  confidence: 0.94,
};
