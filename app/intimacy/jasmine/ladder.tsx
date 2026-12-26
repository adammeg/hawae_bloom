import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ExercisePlayer } from "@/components/exercise-player";
import { SectionHeading } from "@/components/intimacy-ui";
import { JasmineStepShell, useJasmine } from "@/components/jasmine-ui";
import { PrimaryButton, Scale } from "@/components/journey-ui";
import { Card } from "@/components/ui";
import { INTIMACY_EXERCISES } from "@/src/data/intimacy-tools";
import { LADDER_ITEMS } from "@/src/data/jasmine-path";
import { FLIP, formatNumber } from "@/src/i18n/core";
import { tJasmine as t } from "@/src/i18n/texts/jasmine";
import { toIsoDate } from "@/src/lib/dates";
import { pick } from "@/src/lib/intimacy";
import { addTry, feelsEasier, hasMoment, ladder, setLevel } from "@/src/lib/jasmine";
import { colors } from "@/src/theme/colors";

const BREATHE = INTIMACY_EXERCISES.find((exercise) => exercise.id === "breathe")!;

/** She sorts the situations, picks one, and may stay on it as long as she likes. */
export default function LadderScreen() {
  const { path, changePath } = useJasmine();
  const [sorting, setSorting] = useState(!Object.keys(path.levels).length);
  const [item, setItem] = useState<string | null>(null);
  const [before, setBefore] = useState<number>();
  const [after, setAfter] = useState<number>();
  const [note, setNote] = useState<string | null>(null);
  const today = toIsoDate(new Date());
  const steps = ladder(path);
  const current = steps.find((step) => step.id === item);
  const scale = { low: t("tensionLow"), high: t("tensionHigh") };

  function choose(id: string | null) {
    setItem(id);
    setBefore(undefined);
    setAfter(undefined);
    if (id) setNote(null);
  }
  function save() {
    if (!current || !before || !after) return;
    const entry = { date: today, item: current.id, before, after };
    const advice = feelsEasier({ tries: [entry, ...path.tries] }, current.id) ? t("tryEasier") : t("trySame");
    setNote(hasMoment(path, today, "ladder") ? advice : `${t("budOpened")} ${advice}`);
    changePath((value) => addTry(value, entry));
    choose(null);
  }

  return (
    <JasmineStepShell step="ladder" intro={t("ladderIntro")} canFinish={!current}>
      {current ? (
        <Card style={styles.current}>
          <Text accessibilityRole="header" style={styles.currentTitle}>
            {pick(current.label)}
          </Text>
          <Text style={styles.text}>{pick(current.tip)}</Text>
          <Scale label={t("tryBefore")} value={before} onChange={setBefore} {...scale} />
          <Text style={styles.text}>{t("tryText")}</Text>
          <ExercisePlayer exercise={BREATHE} />
          <Scale label={t("tryAfter")} value={after} onChange={setAfter} {...scale} />
          <PrimaryButton label={t("finishStep")} disabled={!before || !after} onPress={save} />
          <Pressable accessibilityRole="button" onPress={() => choose(null)} style={styles.cancel}>
            <Text style={styles.link}>{t("tryCancel")}</Text>
          </Pressable>
        </Card>
      ) : (
        <>
          {note ? (
            <Text accessibilityRole="alert" style={styles.note}>
              {note}
            </Text>
          ) : null}
          <SectionHeading hint={steps.length ? t("ladderHint") : t("ladderEmpty")}>{t("ladderMine")}</SectionHeading>
          {steps.map((step) => {
            const tries = path.tries.filter((entry) => entry.item === step.id).length;
            return (
              <Pressable key={step.id} accessibilityRole="button" onPress={() => choose(step.id)}>
                <Card style={[styles.rung, { marginStart: (step.level - 1) * 9 }]}>
                  <View style={styles.level}>
                    <Text style={styles.levelText}>{formatNumber(step.level)}</Text>
                  </View>
                  <View style={styles.copy}>
                    <Text style={styles.rungTitle}>{pick(step.label)}</Text>
                    <Text style={styles.small}>
                      {t("ladderLevel", { level: formatNumber(step.level) })}
                      {tries ? ` · ${t("ladderTried", { count: formatNumber(tries) })}` : ""}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" style={FLIP} size={18} color={colors.muted} />
                </Card>
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: sorting }}
            onPress={() => setSorting(!sorting)}
            style={styles.sort}
          >
            <Text style={styles.link}>{t("ladderRate")}</Text>
            <Ionicons name={sorting ? "chevron-up" : "chevron-down"} size={18} color={colors.teal} />
          </Pressable>
          {sorting
            ? LADDER_ITEMS.map((situation) => (
                <Card key={situation.id} style={styles.situation}>
                  <Text style={styles.rungTitle}>{pick(situation.label)}</Text>
                  <Scale
                    label={pick(situation.label)}
                    hideLabel
                    value={path.levels[situation.id]}
                    onChange={(level) =>
                      changePath((value) =>
                        // Touching the same number again takes the situation off the ladder.
                        setLevel(value, situation.id, value.levels[situation.id] === level ? undefined : level),
                      )
                    }
                    low={t("ladderEasy")}
                    high={t("ladderHard")}
                  />
                </Card>
              ))
            : null}
          <Text style={styles.small}>{t("ladderNext")}</Text>
        </>
      )}
    </JasmineStepShell>
  );
}

const styles = StyleSheet.create({
  current: { marginTop: 18 },
  currentTitle: { color: colors.ink, fontSize: 19, lineHeight: 27, fontWeight: "900" },
  text: { marginTop: 8, color: colors.inkSoft, fontSize: 16, lineHeight: 24 },
  cancel: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  link: { color: colors.teal, fontSize: 15, fontWeight: "900" },
  note: {
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: colors.tealMist,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 23,
  },
  rung: { marginBottom: 9, padding: 13, flexDirection: "row", alignItems: "center", gap: 11 },
  level: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.roseSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  levelText: { color: colors.roseDeep, fontSize: 16, fontWeight: "900" },
  copy: { flex: 1 },
  rungTitle: { color: colors.ink, fontSize: 15, lineHeight: 22, fontWeight: "800" },
  small: { marginTop: 4, color: colors.muted, fontSize: 14, lineHeight: 20 },
  sort: { marginTop: 8, marginBottom: 6, minHeight: 48, flexDirection: "row", alignItems: "center", gap: 6 },
  situation: { marginBottom: 9 },
});
