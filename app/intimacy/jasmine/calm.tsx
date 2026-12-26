import { useState } from "react";
import { ExercisePlayer } from "@/components/exercise-player";
import { JasmineStepShell } from "@/components/jasmine-ui";
import { Options, Scale } from "@/components/journey-ui";
import { INTIMACY_EXERCISES } from "@/src/data/intimacy-tools";
import { tJasmine as t } from "@/src/i18n/texts/jasmine";
import { pick } from "@/src/lib/intimacy";

/** Only breathing and releasing: strengthening can make the closing worse. */
export const CALM_EXERCISES = INTIMACY_EXERCISES.filter((exercise) =>
  exercise.phases.every((phase) => phase.kind !== "squeeze"),
);

export default function CalmScreen() {
  const [before, setBefore] = useState<number>();
  const [after, setAfter] = useState<number>();
  const [id, setId] = useState(CALM_EXERCISES[0]!.id);
  const exercise = CALM_EXERCISES.find((item) => item.id === id)!;
  const scale = { low: t("tensionLow"), high: t("tensionHigh") };
  return (
    <JasmineStepShell step="calm" intro={t("calmIntro")}>
      <Scale label={t("tensionBefore")} value={before} onChange={setBefore} {...scale} />
      <Options
        label={t("chooseExercise")}
        value={id}
        options={CALM_EXERCISES.map((item) => ({ value: item.id, label: pick(item.title) }))}
        onChange={(value) => value && setId(value)}
      />
      <ExercisePlayer key={id} exercise={exercise} />
      <Scale label={t("tensionAfter")} value={after} onChange={setAfter} {...scale} />
    </JasmineStepShell>
  );
}
