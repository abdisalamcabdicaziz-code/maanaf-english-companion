import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { askJSON, obj, str, arr } from "./ai.server";

const SO_RULES =
  "Somali translations must be natural, accurate Somali (af-Soomaali) as spoken today, not word-by-word.";

export const translateToSomali = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ texts: z.array(z.string().max(2000)).min(1).max(40) }).parse(d))
  .handler(async ({ data }) => {
    const r = await askJSON<{ translations: string[] }>(
      `Translate each English item into Somali. Return exactly one translation per item, same order. ${SO_RULES}`,
      JSON.stringify(data.texts),
      "translations",
      obj({ translations: arr(str) }),
    );
    return r.translations;
  });

export const translateToWorldLanguage = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    texts: z.array(z.string().max(2000)).min(1).max(40),
    targetCode: z.string().regex(/^[a-z]{2,3}$/),
    targetLanguage: z.string().trim().min(2).max(60),
  }).parse(d))
  .handler(async ({ data }) => {
    const r = await askJSON<{ translations: string[] }>(
      `Translate each English item into ${data.targetLanguage} (language code ${data.targetCode}). Return exactly one natural, accurate translation per item in the same order. Do not explain or transliterate unless that is normal for the target language.`,
      JSON.stringify(data.texts),
      "world_translations",
      obj({ translations: arr(str) }),
    );
    return r.translations;
  });

export type DailyWord = { word: string; ipa: string; partOfSpeech: string; meaning: string; example: string; somali: string; somaliNote: string };
export type GrammarLesson = { title: string; explanation: string; examples: string[]; task: string };
export type PracticePrompt = { title: string; prompt: string };
export type QuickCheck = { question: string; answer: string };

export const getDailyLesson = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]), date: z.string().max(12) }).parse(d))
  .handler(async ({ data }) => {
    return askJSON<{ words: DailyWord[]; grammar: GrammarLesson; practice: PracticePrompt; quickCheck: QuickCheck }>(
      `You are MAANAF, an English tutor for Somali speakers. Create one daily lesson pack for CEFR level ${data.level}. Give exactly 5 useful vocabulary words suited to ${data.level} (vary them using the date as inspiration), each with accurate IPA (with slashes), part of speech, a simple English meaning, one natural example sentence, the exact Somali meaning, and a short Somali explanation of usage. Give one short grammar mini-lesson for ${data.level}: title, a clear English explanation (2-4 sentences), 3 example sentences, and a task asking the learner to write one sentence using the rule. Add one practice activity with a title and a prompt asking the learner to tell a 4-6 sentence story or speak about a familiar situation using today's words. Add one quickCheck: a short English question about today's grammar or vocabulary and its concise answer. ${SO_RULES}`,
      `Date: ${data.date}`,
      "lesson",
      obj({
        words: arr(obj({ word: str, ipa: str, partOfSpeech: str, meaning: str, example: str, somali: str, somaliNote: str })),
        grammar: obj({ title: str, explanation: str, examples: arr(str), task: str }),
        practice: obj({ title: str, prompt: str }),
        quickCheck: obj({ question: str, answer: str }),
      }),
    );
  });

export type SentenceCheck = { isCorrect: boolean; corrected: string; explanation: string; somaliExplanation: string };

export const checkSentence = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ sentence: z.string().min(1).max(500), topic: z.string().max(200) }).parse(d))
  .handler(async ({ data }) =>
    askJSON<SentenceCheck>(
      `You are a kind English teacher. The learner practised the grammar topic "${data.topic}". Check their sentence. If it is fully correct and natural, isCorrect=true and corrected is the same sentence. Otherwise give the corrected sentence. Explain briefly in English, then the same explanation in Somali. ${SO_RULES}`,
      data.sentence,
      "check",
      obj({ isCorrect: { type: "boolean" }, corrected: str, explanation: str, somaliExplanation: str }),
    ),
  );

export type TutorReply = { reply: string; hasMistake: boolean; corrected: string; note: string };

export const tutorChat = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        topic: z.string().max(60),
        level: z.string().max(4),
        messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).min(1).max(30),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const transcript = data.messages.map((m) => `${m.role === "user" ? "Learner" : "Tutor"}: ${m.content}`).join("\n");
    return askJSON<TutorReply>(
      `You are MAANAF, a warm, encouraging spoken-English conversation coach for a Somali speaker at about CEFR ${data.level}. Topic: ${data.topic}. Reply only in natural English, 1-3 short sentences suitable for speaking aloud, and always end with a question to keep the conversation going. Also check the learner's LAST message: set hasMistake true only for real grammar/word mistakes, give the corrected version and a very short note in English (empty strings if no mistake).`,
      transcript,
      "tutor",
      obj({ reply: str, hasMistake: { type: "boolean" }, corrected: str, note: str }),
    );
  });

export type ExamQuestion = {
  kind: "mcq" | "fill" | "listening";
  category: "Vocabulary" | "Grammar" | "Listening";
  prompt: string;
  audioText: string;
  options: string[];
  answer: string;
  explanation: string;
  somaliExplanation: string;
};

export const generateExam = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]) }).parse(d))
  .handler(async ({ data }) => {
    const r = await askJSON<{ questions: ExamQuestion[] }>(
      `Create a 10-question English exam for CEFR ${data.level} for Somali learners: 4 Vocabulary multiple-choice (kind "mcq"), 3 Grammar fill-in-the-blank (kind "fill", prompt contains "___", options empty array, answer is the single missing word or short phrase), 3 Listening (kind "listening": audioText is a sentence or short dialogue to be spoken aloud, prompt is a question about it, 4 options). mcq and listening have exactly 4 options and answer equals one option exactly. audioText is an empty string for non-listening. Explanations: short English plus Somali. ${SO_RULES}`,
      `Level ${data.level}, seed ${Math.random().toString(36).slice(2, 8)}`,
      "exam",
      obj({
        questions: arr(
          obj({
            kind: { type: "string", enum: ["mcq", "fill", "listening"] },
            category: { type: "string", enum: ["Vocabulary", "Grammar", "Listening"] },
            prompt: str,
            audioText: str,
            options: arr(str),
            answer: str,
            explanation: str,
            somaliExplanation: str,
          }),
        ),
      }),
    );
    return r.questions;
  });
