import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ExercisePlayer } from "@/components/exercise-player";
import { IntimacyShell } from "@/components/intimacy-ui";
import { Card } from "@/components/ui";
import { INTIMACY_EXERCISES, type IntimacyExercise } from "@/src/data/intimacy-tools";
import { formatNumber } from "@/src/i18n/core";
import { tIntimacy as t } from "@/src/i18n/texts/intimacy";
import { exerciseSeconds, pick } from "@/src/lib/intimacy";
import { colors } from "@/src/theme/colors";

export default function ExercisesScreen() {
  const [exercise, setExercise] = useState<IntimacyExercise | null>(null);
  return (
    <IntimacyShell title={t("exHead")} accent={t("exAccent")} intro={t("exIntro")}>
      {exercise ? (
        <ExercisePlayer key={exercise.id} exercise={exercise} onLeave={() => setExercise(null)} />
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
});
