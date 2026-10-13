import type { Api, ChapterProgress, PracticeQuery, PracticeSet, QuestionSearch } from "../api/types";
import type { Bilingual, MasteryLevel, Question, StemSet } from "@plusmcq/contracts";
import { seeded } from "@/lib/random";
import { SUBJECTS, subjectById, subjectBySlug, subjectsForStudent } from "@/data/subjects";
import { chapterById, chaptersOf, topicById, topicsOf } from "@/data/syllabus";
import { CONCEPTS, CHAPTER_SUMMARIES, conceptById } from "@/data/concepts";
import { QUESTIONS, STEM_SETS, questionById, stemSetById } from "@/data/questions";
import {
  BOOKMARKS,
  CONTINUE,
  DAILY_CHALLENGE,
  LEADERBOARDS,
  LEAGUE,
  MASTERY,
  MISTAKES,
  REVIEW_DUE,
  STREAK,
  ACTIVITY,
  STRONG_TOPICS,
  WEAK_TOPICS,
  masteryByTopic,
} from "@/data/progress";
import { EXAM_HISTORY, FINAL_TESTS, LIVE_EXAMS, MODEL_TESTS, boardPaper, liveById, meritList } from "@/data/exams";
import { BADGES, GAME_MODES, SEASON_EVENTS } from "@/data/game";
import { COUPONS, ENTITLEMENTS, PAYMENTS, PLUS_PRICES, FAMILY_PRICE } from "@/data/billing";
import { DEVICES } from "@/data/account";
import { GUARDIAN, ME, SIBLING } from "@/data/people";
import { ASSIGNMENTS, BATCHES, ORG, PAPERS, SEAT_INVOICES, TEACHERS, batchById, paperById } from "@/data/institution";
import { ADMIN_USERS, AUDIT_LOG, CORRECTION_QUEUE, COVERAGE, GENERATOR_SAMPLE, IMPORT_ISSUES, IMPORT_JOBS, ITEM_STATS, LIVE_CONTROL, LIVE_FLAGS, MEDIA, RECON_ROWS, REVIEW_ITEMS, STAFF, SUPPORT_MACROS, SUPPORT_TICKETS, SYLLABUS_EDITIONS } from "@/data/studio";

const resolve = <T,>(value: T): Promise<T> => Promise.resolve(value);
const byIds = (ids: string[]) => ids.map((id) => questionById.get(id)).filter((q): q is Question => Boolean(q));

const LEVEL_ORDER: MasteryLevel[] = ["not-started", "attempted", "familiar", "proficient", "mastered"];

/** Pulls in the shared passage for stem questions and keeps each set's questions together. */
function withStemSets(questions: Question[]): { questions: Question[]; stemSets: StemSet[] } {
  const out: Question[] = [];
  const seen = new Set<string>();
  const sets: StemSet[] = [];
  for (const q of questions) {
    if (seen.has(q.id)) continue;
    if (q.stemSetId) {
      const set = stemSetById.get(q.stemSetId);
      if (set) {
        sets.push(set);
        for (const id of set.questionIds) {
          const member = questionById.get(id);
          if (member && !seen.has(id)) {
            out.push(member);
            seen.add(id);
          }
        }
        continue;
      }
    }
    out.push(q);
    seen.add(q.id);
  }
  return { questions: out, stemSets: sets };
}

function pool(version: "bn" | "en" = ME.version) {
  return QUESTIONS.filter((q) => q.verified && q.version === version);
}

function practiceSet(query: PracticeQuery): PracticeSet {
  const version = query.version ?? ME.version;
  const count = query.count ?? 10;
  const rng = seeded(`${query.mode}-${query.id ?? ""}-${count}`);
  let picked: Question[] = [];
  let title: Bilingual = { bn: "অনুশীলন", en: "Practice" };
  let backHref = "/today";

  switch (query.mode) {
    case "chapter": {
      const chapter = query.id ? chapterById.get(query.id) : undefined;
      const inChapter = pool(version).filter((q) => q.chapterId === query.id);
      const sameSubject = pool(version).filter((q) => chapter && q.subjectId === chapter.subjectId && q.chapterId !== query.id);
      picked = [...inChapter, ...rng.shuffle(sameSubject)].slice(0, Math.max(count, inChapter.length));
      if (chapter) {
        const subject = subjectById.get(chapter.subjectId);
        title = { bn: `${chapter.name.bn}`, en: `${chapter.name.en}` };
        backHref = `/learn/${subject?.slug}/${chapter.id}`;
      }
      break;
    }
    case "topic": {
      const topic = query.id ? topicById.get(query.id) : undefined;
      const inTopic = pool(version).filter((q) => q.topicId === query.id);
      const inChapter = pool(version).filter((q) => topic && q.chapterId === topic.chapterId && q.topicId !== query.id);
      picked = [...inTopic, ...inChapter].slice(0, count);
      if (topic) title = topic.name;
      break;
    }
    case "quick": {
      const mine = new Set(subjectsForStudent(ME.classLevel, ME.group).map((s) => s.id));
      picked = rng.shuffle(pool(version).filter((q) => mine.has(q.subjectId) && q.format !== "stem")).slice(0, count);
      title = { bn: "দ্রুত অনুশীলন", en: "Quick practice" };
      break;
    }
    case "tag": {
      picked = rng.shuffle(pool(version).filter((q) => q.tag === query.id)).slice(0, count);
      const names: Record<string, Bilingual> = {
        conceptual: { bn: "ধারণামূলক প্রশ্ন", en: "Conceptual questions" },
        formula: { bn: "সূত্রভিত্তিক প্রশ্ন", en: "Formula questions" },
        memory: { bn: "মুখস্থনির্ভর প্রশ্ন", en: "Memory questions" },
        tricky: { bn: "কৌশলী প্রশ্ন", en: "Tricky questions" },
      };
      title = names[query.id ?? ""] ?? title;
      backHref = "/learn";
      break;
    }
    case "board": {
      picked = rng.shuffle(pool(version).filter((q) => q.board && (!query.id || q.subjectId === query.id))).slice(0, count);
      title = { bn: "বোর্ড প্রশ্ন অনুশীলন", en: "Board question practice" };
      backHref = "/boards";
      break;
    }
    case "weak": {
      const weak = new Set(WEAK_TOPICS.map((t) => topicById.get(t)?.chapterId));
      picked = rng.shuffle(pool(version).filter((q) => weak.has(q.chapterId))).slice(0, count);
      title = { bn: "দুর্বল টপিক", en: "Weak topics" };
      backHref = "/progress";
      break;
    }
    case "review": {
      picked = byIds(REVIEW_DUE);
      title = { bn: "আজকের রিভিশন", en: "Today's review" };
      backHref = "/review";
      break;
    }
    case "mistakes": {
      picked = byIds(MISTAKES.filter((m) => !m.resolved).map((m) => m.questionId));
      title = { bn: "ভুলগুলো আবার", en: "Retry mistakes" };
      backHref = "/review/mistakes";
      break;
    }
    case "daily": {
      picked = byIds(DAILY_CHALLENGE.questionIds);
      title = { bn: "আজকের চ্যালেঞ্জ", en: "Daily challenge" };
      break;
    }
    case "similar": {
      const seed = query.id ? questionById.get(query.id) : undefined;
      picked = seed ? pool(version).filter((q) => q.id !== seed.id && (q.topicId === seed.topicId || q.chapterId === seed.chapterId)).slice(0, 3) : [];
      title = { bn: "মিলিয়ে দেখো", en: "Try a similar one" };
      break;
    }
    case "custom": {
      picked = rng
        .shuffle(
          pool(version).filter(
            (q) =>
              (!query.subjectIds?.length || query.subjectIds.includes(q.subjectId)) &&
              (!query.chapterIds?.length || query.chapterIds.includes(q.chapterId)) &&
              (!query.tags?.length || query.tags.includes(q.tag)) &&
              (!query.difficulty?.length || query.difficulty.includes(q.difficulty)) &&
              (!query.boardsOnly || Boolean(q.board)),
          ),
        )
        .slice(0, count);
      title = { bn: "নিজের মতো সেট", en: "Custom set" };
      backHref = "/practice/custom";
      break;
    }
  }
  const { questions, stemSets } = withStemSets(picked);
  return { title, questions, stemSets, mode: query.mode, backHref };
}

function matches(q: Question, s: QuestionSearch) {
  if (s.subjectId && q.subjectId !== s.subjectId) return false;
  if (s.chapterId && q.chapterId !== s.chapterId) return false;
  if (s.tag && q.tag !== s.tag) return false;
  if (s.board && q.board?.board !== s.board) return false;
  if (s.difficulty && q.difficulty !== s.difficulty) return false;
  if (s.verified !== undefined && q.verified !== s.verified) return false;
  if (s.version && q.version !== s.version) return false;
  if (s.text) {
    const needle = s.text.toLowerCase().trim();
    const hay = [q.stem, ...(q.statements ?? []), ...q.options.map((o) => o.text), q.explanation].join(" ").toLowerCase();
    if (!needle.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function chapterProgress(subjectId: string): ChapterProgress[] {
  return chaptersOf(subjectId).map((c) => {
    const topics = topicsOf(c.id);
    const ms = topics.map((t) => masteryByTopic.get(t.id)).filter(Boolean) as typeof MASTERY;
    const answered = ms.reduce((s, m) => s + m.answered, 0);
    const correct = ms.reduce((s, m) => s + m.correct, 0);
    const started = ms.filter((m) => m.level !== "not-started").length;
    const mastered = ms.filter((m) => m.level === "mastered").length;
    const minLevel = ms.length ? ms.reduce((lo, m) => (LEVEL_ORDER.indexOf(m.level) < LEVEL_ORDER.indexOf(lo) ? m.level : lo), "mastered" as MasteryLevel) : "not-started";
    const avg = ms.length ? LEVEL_ORDER[Math.round(ms.reduce((s, m) => s + LEVEL_ORDER.indexOf(m.level), 0) / ms.length)] : "not-started";
    return {
      chapterId: c.id,
      answered,
      correct,
      topicsTotal: topics.length,
      topicsStarted: started,
      topicsMastered: mastered,
      level: started === 0 ? "not-started" : mastered === topics.length ? "mastered" : minLevel === "not-started" ? "attempted" : avg,
    };
  });
}

export const mockApi: Api = {
  catalog: {
    allSubjects: () => resolve(SUBJECTS),
    subjectsFor: async (classLevel, group) => subjectsForStudent(classLevel, group),
    subject: async (idOrSlug, classLevel = ME.classLevel) => subjectById.get(idOrSlug) ?? subjectBySlug(classLevel, idOrSlug),
    chapters: async (subjectId) => chaptersOf(subjectId),
    chapter: async (id) => chapterById.get(id),
    topics: async (chapterId) => topicsOf(chapterId),
    topic: async (id) => topicById.get(id),
    concept: async (id) => conceptById.get(id),
    concepts: async () => CONCEPTS,
    chapterSummary: async (chapterId) => CHAPTER_SUMMARIES[chapterId],
  },
  questions: {
    byIds: async (ids) => byIds(ids),
    get: async (id) => questionById.get(id),
    practiceSet: async (query) => practiceSet(query),
    search: async (query) => QUESTIONS.filter((q) => matches(q, query)),
    stemSets: async (ids) => STEM_SETS.filter((s) => ids.includes(s.id)),
    similar: async (id) => practiceSet({ mode: "similar", id }).questions[0],
    count: async (query) => QUESTIONS.filter((q) => matches(q, query)).length,
  },
  progress: {
    mastery: () => resolve(MASTERY),
    chapterProgress: async (subjectId) => chapterProgress(subjectId),
    subjectProgress: async (subjectIds) =>
      subjectIds.map((subjectId) => {
        const cps = chapterProgress(subjectId);
        const topicsTotal = cps.reduce((s, c) => s + c.topicsTotal, 0);
        return {
          subjectId,
          answered: cps.reduce((s, c) => s + c.answered, 0),
          correct: cps.reduce((s, c) => s + c.correct, 0),
          coverage: topicsTotal ? cps.reduce((s, c) => s + c.topicsStarted, 0) / topicsTotal : 0,
        };
      }),
    continueWhere: () => resolve(CONTINUE),
    streak: () => resolve(STREAK),
    activity: () => resolve(ACTIVITY),
    mistakes: async () =>
      MISTAKES.map((m) => ({ ...m, question: questionById.get(m.questionId)! })).filter((m) => m.question),
    reviewDue: async () => byIds(REVIEW_DUE),
    bookmarks: async () => BOOKMARKS.map((b) => ({ ...b, question: questionById.get(b.questionId)! })),
    weakTopics: async () => WEAK_TOPICS.map((id) => topicById.get(id)!).filter(Boolean),
    strongTopics: async () => STRONG_TOPICS.map((id) => topicById.get(id)!).filter(Boolean),
  },
  exams: {
    modelTests: () => resolve(MODEL_TESTS),
    finalTests: () => resolve(FINAL_TESTS),
    exam: async (id) => [...MODEL_TESTS, ...FINAL_TESTS, ...LIVE_EXAMS].find((e) => e.id === id),
    liveExams: async () => LIVE_EXAMS.map(freshLobby),
    live: async (id) => {
      const exam = liveById.get(id);
      return exam ? freshLobby(exam) : undefined;
    },
    merit: async (id) => meritList(id),
    history: () => resolve(EXAM_HISTORY),
    result: async (examId) => EXAM_HISTORY.find((h) => h.exam.id === examId),
    saveAnswers: async () => {},
    submit: async () => ({ accepted: true }),
    boardPaper: async (board, year, subjectId) => boardPaper(board, year, subjectId),
  },
  game: {
    badges: async () =>
      BADGES.map((b) => {
        const value = BADGE_VALUES[b.id] ?? 0;
        return { ...b, value, earnedAt: value >= b.target ? EARNED_AT[b.id] : undefined };
      }),
    league: () => resolve(LEAGUE),
    leaderboard: async (scope) => LEADERBOARDS[scope],
    modes: () => resolve(GAME_MODES),
    events: () => resolve(SEASON_EVENTS),
  },
  commerce: {
    prices: async () => [...PLUS_PRICES, FAMILY_PRICE],
    entitlements: async (plan) => ENTITLEMENTS[plan],
    payments: () => resolve(PAYMENTS),
    validateCoupon: async (code) => COUPONS.find((c) => c.code.toLowerCase() === code.trim().toLowerCase()) ?? null,
  },
  account: {
    me: () => resolve(ME),
    guardian: () => resolve(GUARDIAN),
    children: () => resolve([ME, SIBLING]),
    devices: () => resolve(DEVICES),
  },
  org: {
    org: () => resolve(ORG),
    teachers: () => resolve(TEACHERS),
    batches: () => resolve(BATCHES),
    batch: async (id) => batchById.get(id),
    assignments: async (batchId) => (batchId ? ASSIGNMENTS.filter((a) => a.batchId === batchId) : ASSIGNMENTS),
    papers: () => resolve(PAPERS),
    paper: async (id) => paperById.get(id),
    invoices: () => resolve(SEAT_INVOICES),
  },
  studio: {
    staff: () => resolve(STAFF),
    reviewQueue: () => resolve(REVIEW_ITEMS),
    corrections: () => resolve(CORRECTION_QUEUE),
    itemStats: () => resolve(ITEM_STATS),
    coverage: () => resolve(COVERAGE),
    imports: () => resolve(IMPORT_JOBS),
    importIssues: async (jobId) => IMPORT_ISSUES[jobId] ?? [],
    media: () => resolve(MEDIA),
    editions: () => resolve(SYLLABUS_EDITIONS),
    generate: async (seedId) => {
      await new Promise((r) => setTimeout(r, 1600));
      return GENERATOR_SAMPLE.drafts.map((d, i) => ({ ...d, id: `${seedId}-g${i + 1}` }));
    },
  },
  admin: {
    users: async (query = "") => {
      const needle = query.replace(/[\s-]/g, "").toLowerCase();
      return ADMIN_USERS.filter((u) => !needle || `${u.name}${u.id}${u.phone}`.replace(/[\s-]/g, "").toLowerCase().includes(needle));
    },
    reconciliation: () => resolve(RECON_ROWS),
    liveControl: async () => LIVE_CONTROL,
    liveFlags: async () => LIVE_FLAGS,
    tickets: () => resolve(SUPPORT_TICKETS),
    macros: () => resolve(SUPPORT_MACROS),
    audit: () => resolve(AUDIT_LOG),
  },
};

/** The demo lobby always opens four minutes before start, whenever the page is loaded. */
function freshLobby<T extends (typeof LIVE_EXAMS)[number]>(exam: T): T {
  if (exam.status !== "lobby") return exam;
  return { ...exam, startsAt: new Date(Date.now() + 4 * 60_000).toISOString() };
}

const BADGE_VALUES: Record<string, number> = {
  "first-step": 50,
  "sharp-mind": 250,
  "warrior-7": 23,
  "speed-master": 16,
  "concept-king": 91,
  "q-1000": 1000,
  "q-10000": 2099,
  "chapter-motion": 1,
  "chapter-force": 0,
  "subject-chemistry": 2,
  "live-regular": 3,
  "battle-10": 10,
};
const EARNED_AT: Record<string, string> = {
  "first-step": "2026-08-13T14:20:00Z",
  "sharp-mind": "2026-10-12T14:41:00Z",
  "warrior-7": "2026-09-27T13:02:00Z",
  "q-1000": "2026-09-19T15:10:00Z",
  "chapter-motion": "2026-10-04T12:30:00Z",
  "battle-10": "2026-10-08T13:45:00Z",
};

