import type { Selection } from "../../domain/answerSelector";

const CODES = ["en", "pt", "es"] as const;

const MARKERS: Record<(typeof CODES)[number], readonly string[]> = {
  en: ["the", "what", "does", "he", "his", "is", "how", "where", "which", "who", "has", "can", "do", "you", "about", "with"],
  pt: ["o", "ele", "dele", "voce", "quais", "qual", "onde", "tem", "ja", "nao", "com", "faz", "oi", "sao", "esta", "uma", "um", "em"],
  es: ["el", "cual", "cuales", "donde", "tiene", "sus", "con", "hace", "hola", "ha", "una", "usted", "eres", "en"],
};

export function guessLanguage(words: readonly string[]): Selection["language"] {
  const [best, next] = CODES.map((code) => ({
    code,
    score: words.filter((word) => MARKERS[code].includes(word)).length,
  })).sort((a, b) => b.score - a.score);

  if (best.score === next.score) return { code: "other", probability: 0 };

  return { code: best.code, probability: best.score / (best.score + next.score) };
}
