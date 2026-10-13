import type { Locale, Question, TutorMessage } from "@plusmcq/contracts";
import { TUTOR_OFFTOPIC, TUTOR_REFUSAL, TUTOR_SCRIPT } from "@/data/tutor";
import { optionLabel } from "@/lib/format";

/**
 * Prototype stand-in for POST /v1/tutor/messages. The real service grounds every reply on our
 * question, explanation and concept card, runs a minor-safety filter, and checks arithmetic in code.
 */
export function tutorReply(input: { text: string; question?: Question; socratic: boolean; locale: Locale }): TutorMessage {
  const { text, question, socratic, locale } = input;
  const id = `tm-${Date.now()}`;
  const at = new Date().toISOString();

  if (TUTOR_OFFTOPIC.test(text)) {
    return { id, role: "tutor", text: TUTOR_REFUSAL[locale], at, refused: true };
  }

  const scripted = TUTOR_SCRIPT.find((s) => s.match.test(text));
  if (scripted) {
    return { id, role: "tutor", text: (socratic ? scripted.socratic : scripted.direct)[locale], at, grounding: scripted.grounding, checked: socratic ? undefined : scripted.checked };
  }

  if (question) {
    const label = optionLabel(question.answer, question.version);
    const key = question.options[question.answer].text;
    if (socratic) {
      const lead =
        locale === "bn"
          ? `চলো ধাপে ধাপে ভাবি। প্রশ্নটা আসলে কী জানতে চাইছে, এক লাইনে নিজের ভাষায় বলো তো?\n\nইঙ্গিত: ${question.hint ?? "প্রশ্নের মূল শব্দটি খুঁজে বের করো, তারপর অপশনগুলো একে একে যাচাই করো।"}`
          : `Let's go step by step. In one line, what is the question really asking?\n\nHint: ${question.hint ?? "Find the key word in the question, then test the options one by one."}`;
      return { id, role: "tutor", text: lead, at, grounding: [{ kind: "question", id: question.id }] };
    }
    const body =
      locale === "bn"
        ? `সঠিক উত্তর (${label}) ${key}।\n\n${question.simpler ?? question.explanation}`
        : `The answer is (${label}) ${key}.\n\n${question.simpler ?? question.explanation}`;
    return { id, role: "tutor", text: body, at, grounding: [{ kind: "explanation", id: question.id }, ...(question.conceptCardId ? [{ kind: "concept" as const, id: question.conceptCardId }] : [])] };
  }

  return {
    id,
    role: "tutor",
    text:
      locale === "bn"
        ? socratic
          ? "ভালো প্রশ্ন। প্রথমে বলো, এটা কোন অধ্যায়ের? আর তুমি নিজে কতটুকু বুঝেছ, সেখান থেকে শুরু করি।"
          : "এটা কোন অধ্যায়ের প্রশ্ন জানালে আমি বইয়ের ধারণা ধরে ধাপে ধাপে বুঝিয়ে দিতে পারি।"
        : socratic
          ? "Good question. First, which chapter is it from? Tell me what you already understand and we'll start there."
          : "Tell me which chapter it's from and I'll explain it step by step from the textbook idea.",
    at,
  };
}
