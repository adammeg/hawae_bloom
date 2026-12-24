import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { IntimacyShell } from "@/components/intimacy-ui";
import { PrimaryButton } from "@/components/journey-ui";
import { Card } from "@/components/ui";
import { INTIMACY_EXERCISES, type ExercisePhase, type IntimacyExercise } from "@/src/data/intimacy-tools";
import { formatNumber } from "@/src/i18n/core";
import { tIntimacy as t } from "@/src/i18n/texts/intimacy";
import { exerciseSeconds, exerciseStep, pick } from "@/src/lib/intimacy";
import { colors } from "@/src/theme/colors";

export default function ExercisesScreen() {
  const [exercise, setExercise] = useState<IntimacyExercise | null>(null);
  return (
    <IntimacyShell title={t("exHead")} accent={t("exAccent")} intro={t("exIntro")}>
      {exercise ? (
        <Player key={exercise.id} exercise={exercise} onLeave={() => setExercise(null)} />
      ) : (
        INTIMACY_EXERCISES.map((item) => (
          <Pressable key={item.id} accessibilityRole="button" onPress={() => setExercise(item)}>
            <Card style={styles.item}>
              <View style={styles.icon}>
                <Ionicons name={item.icon} size={23} color={colors.teal} />
              </View>
              <View style={styles.copy}>
                <Text style={styles.title}>{pick(item.title)}</Text>
                <Text style={styles.text}>{pick(item.text)}</Text>
              </View>
              <Text style={styles.duration}>
                {t("duration", { minutes: formatNumber(Math.max(1, Math.round(exerciseSeconds(item) / 60))) })}
              </Text>
            </Card>
          </Pressable>
        ))
      )}
      <Text style={styles.note}>{t("exNote")}</Text>
    </IntimacyShell>
  );
}

const BIG: ExercisePhase["kind"][] = ["in", "release"];

function Player({ exercise, onLeave }: { exercise: IntimacyExercise; onLeave: () => void }) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [still, setStill] = useState(false);
  const [size] = useState(() => new Animated.Value(0.7));
  const step = exerciseStep(exercise, elapsed);
  const running = startedAt !== null && step !== null;
  const kind = running ? step.phase.kind : null;
  const seconds = running ? step.phase.seconds : 0;
  const repeat = running ? step.repeat : 0;
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    AccessibilityInfo.isReduceMotionEnabled().then(
      (reduced) => mounted.current && setStill(reduced),
      () => undefined,
    );
    return () => {
      mounted.current = false;
    };
  }, []);

  // The time comes from the clock: a slow phone, or a pause in the background, never shifts the phases.
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setElapsed((Date.now() - startedAt) / 1000), 200);
    return () => clearInterval(timer);
  }, [running, startedAt]);

  useEffect(() => {
    if (still) return;
    const animation = Animated.timing(size, {
      toValue: kind && BIG.includes(kind) ? 1 : 0.7,
      duration: kind ? seconds * 1000 : 400,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [kind, repeat, seconds, size, still]);

  const done = startedAt !== null && step === null;
  function start() {
    setElapsed(0);
    setStartedAt(Date.now());
  }

  return (
    <View>
      <Card style={styles.player}>
        <Text accessibilityRole="header" style={styles.playerTitle}>
          {pick(exercise.title)}
        </Text>
        <Text style={styles.playerText}>{pick(exercise.text)}</Text>
        <View style={styles.stage}>
          <Animated.View style={[styles.circle, { transform: [{ scale: size }] }]} />
          <View style={styles.center} accessibilityLiveRegion="polite">
            {running ? (
              <>
                <Text style={styles.phase}>{t(`phase_${step.phase.kind}`)}</Text>
                <Text importantForAccessibility="no" style={styles.count}>
                  {formatNumber(step.left)}
                </Text>
              </>
            ) : (
              <Ionicons name={done ? "checkmark" : exercise.icon} size={48} color="#FFFFFF" />
            )}
          </View>
        </View>
        <Text style={styles.repeat}>
          {running
            ? t("repeatCount", { current: formatNumber(step.repeat), total: formatNumber(exercise.repeats) })
            : done
              ? t("exDone")
              : " "}
        </Text>
        {exercise.caution && !running && !done ? <Text style={styles.caution}>{pick(exercise.caution)}</Text> : null}
        <PrimaryButton
          label={running ? t("stop") : done ? t("again") : t("start")}
          onPress={running ? () => setStartedAt(null) : start}
        />
      </Card>
      <Pressable accessibilityRole="button" onPress={onLeave} style={styles.leave}>
        <Text style={styles.leaveText}>{t("choose")}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { marginTop: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.tealSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1 },
  title: { color: colors.ink, fontSize: 16, lineHeight: 22, fontWeight: "900" },
  text: { marginTop: 3, color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  duration: { color: colors.teal, fontSize: 14, fontWeight: "900" },
  note: { marginTop: 18, color: colors.muted, fontSize: 14, lineHeight: 21 },
  player: { marginTop: 16, alignItems: "stretch" },
  playerTitle: { textAlign: "center", color: colors.ink, fontSize: 20, lineHeight: 27, fontWeight: "900" },
  playerText: { marginTop: 6, textAlign: "center", color: colors.inkSoft, fontSize: 15, lineHeight: 22 },
  stage: { height: 230, alignItems: "center", justifyContent: "center" },
  // Fixed deep teal in both themes, so the white text stays readable.
  circle: { position: "absolute", width: 210, height: 210, borderRadius: 105, backgroundColor: "#0A5C5C" },
  center: { alignItems: "center" },
  phase: { color: "#FFFFFF", fontSize: 20, lineHeight: 28, fontWeight: "900" },
  count: { color: "#FFFFFF", fontSize: 38, lineHeight: 46, fontWeight: "900" },
  repeat: { textAlign: "center", color: colors.muted, fontSize: 15, fontWeight: "800" },
  caution: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#FFF6DE",
    color: "#5C3B00",
    fontSize: 14,
    lineHeight: 21,
  },
  leave: { marginTop: 6, minHeight: 48, alignItems: "center", justifyContent: "center" },
  leaveText: { color: colors.teal, fontSize: 15, fontWeight: "900" },
});
