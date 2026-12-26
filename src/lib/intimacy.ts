import { INTIMACY_TOPICS, type Bilingual, type ExercisePhase, type IntimacyExercise } from "@/src/data/intimacy-tools";
import { LANGUAGE } from "@/src/i18n/core";
import type { Intimacy, IntimacyCheckIn } from "@/src/lib/journals";

/** Text in the interface language; French when the language has no version. */
export const pick = (text: Bilingual) => (LANGUAGE === "aeb" ? text.aeb : text.fr);

export const toggle = (list: readonly string[], id: string) =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

/** Articles for the chosen subjects: the first of each subject, then the second of each, without repeats. */
export function articlesFor(topicIds: readonly string[], limit = 5): string[] {
  const lists = INTIMACY_TOPICS.filter((topic) => topicIds.includes(topic.id)).map((topic) => topic.articles);
  const longest = Math.max(0, ...lists.map((list) => list.length));
  const ordered = Array.from({ length: longest }, (_, rank) => lists.flatMap((list) => list[rank] ?? [])).flat();
  return [...new Set(ordered)].slice(0, limit);
}

/** A good reason to talk about it with someone: it lasts, or it weighs. Never a diagnosis. */
export const worthTalkingAbout = (entry: Pick<IntimacyCheckIn, "weight" | "since">) =>
  (entry.weight ?? 0) >= 4 || entry.since === "months" || entry.since === "always";

/** One check-in per day (the latest), a year of history at most. */
export function saveCheckIn(intimacy: Intimacy, entry: IntimacyCheckIn): Intimacy {
  const checkIns = [entry, ...intimacy.checkIns.filter((item) => item.date !== entry.date)]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 60);
  return { ...intimacy, checkIns };
}

/** What she takes to the consultation: only what she ticked or wrote. Null when there is nothing. */
export function consultationText(
  intimacy: Pick<Intimacy, "questions" | "notes">,
  titles: { heading: string; questions: string; notes: string },
): string | null {
  const questions = INTIMACY_TOPICS.flatMap((topic) =>
    Object.entries(topic.questions)
      .filter(([id]) => intimacy.questions.includes(id))
      .map(([, text]) => `• ${pick(text)}`),
  );
  const notes = intimacy.notes.trim();
  if (!questions.length && !notes) return null;
  return [
    titles.heading,
    ...(questions.length ? [`${titles.questions}\n${questions.join("\n")}`] : []),
    ...(notes ? [`${titles.notes}\n${notes}`] : []),
  ].join("\n\n");
}

export const exerciseSeconds = (exercise: Pick<IntimacyExercise, "phases" | "repeats">) =>
  exercise.repeats * exercise.phases.reduce((sum, phase) => sum + phase.seconds, 0);

export type ExerciseStep = { phase: ExercisePhase; repeat: number; left: number } | null;

/** Where the exercise is after a number of seconds. Null once it is finished. */
export function exerciseStep(exercise: Pick<IntimacyExercise, "phases" | "repeats">, elapsed: number): ExerciseStep {
  const cycle = exercise.phases.reduce((sum, phase) => sum + phase.seconds, 0);
  if (elapsed >= cycle * exercise.repeats) return null;
  let rest = elapsed % cycle;
  for (const phase of exercise.phases) {
    if (rest < phase.seconds)
      return { phase, repeat: Math.floor(elapsed / cycle) + 1, left: Math.ceil(phase.seconds - rest) };
    rest -= phase.seconds;
  }
  return null;
}

/** Shuffles without touching the source (cards of the true/false game). */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}
