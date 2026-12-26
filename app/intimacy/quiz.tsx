import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { IntimacyShell, openArticle } from "@/components/intimacy-ui";
import { PrimaryButton } from "@/components/journey-ui";
import { Card } from "@/components/ui";
import { TRUE_FALSE_CARDS } from "@/src/data/intimacy-tools";
import { tIntimacy as t } from "@/src/i18n/texts/intimacy";
import { pick, shuffled } from "@/src/lib/intimacy";
import { colors } from "@/src/theme/colors";

/** True or false: the explanation comes at once, whatever the answer. Nothing is stored. */
export default function QuizScreen() {
  const [cards, setCards] = useState(() => shuffled(TRUE_FALSE_CARDS));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const total = cards.length;
  const card = cards[index];

  function reply(value: boolean) {
    setAnswer(value);
    if (value === card?.answer) setScore((current) => current + 1);
  }
  function next() {
    setAnswer(null);
    setIndex((current) => current + 1);
  }
  function replay() {
    setCards(shuffled(TRUE_FALSE_CARDS));
    setIndex(0);
    setAnswer(null);
    setScore(0);
  }

  return (
    <IntimacyShell title={t("quizHead")} accent={t("quizAccent")}>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: total, now: Math.min(index, total) }}
        style={styles.track}
      >
        <View style={[styles.fill, { width: `${(index / total) * 100}%` }]} />
      </View>
      {card ? (
        <>
          <Text style={styles.progress}>{t("quizProgress", { current: index + 1, total })}</Text>
          <Card style={styles.card}>
            <Text accessibilityRole="header" style={styles.statement}>
              {pick(card.statement)}
            </Text>
            {answer === null ? (
              <View style={styles.answers}>
                {[true, false].map((value) => (
                  <Pressable
                    key={String(value)}
                    accessibilityRole="button"
                    onPress={() => reply(value)}
                    style={styles.answer}
                  >
                    <Ionicons
                      name={value ? "checkmark" : "close"}
                      size={24}
                      color={value ? colors.teal : colors.roseDeep}
                    />
                    <Text style={styles.answerText}>{value ? t("isTrue") : t("isFalse")}</Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <View accessibilityLiveRegion="polite">
                <View style={styles.verdict}>
                  <Ionicons
                    name={answer === card.answer ? "checkmark-circle" : "bulb-outline"}
                    size={22}
                    color={answer === card.answer ? colors.teal : colors.roseDeep}
                  />
                  <Text style={styles.verdictText}>{answer === card.answer ? t("right") : t("wrong")}</Text>
                </View>
                <Text style={styles.why}>{pick(card.why)}</Text>
                <Pressable accessibilityRole="link" onPress={() => openArticle(card.article)} style={styles.more}>
                  <Ionicons name="book-outline" size={18} color={colors.teal} />
                  <Text style={styles.moreText}>{t("learnMore")}</Text>
                </Pressable>
              </View>
            )}
          </Card>
          {answer !== null ? (
            <PrimaryButton label={index + 1 < total ? t("next") : t("finish")} onPress={next} />
          ) : null}
        </>
      ) : (
        <>
          <Card style={styles.card}>
            <Ionicons name="sparkles" size={30} color={colors.gold} />
            <Text accessibilityRole="header" style={styles.statement}>
              {t("quizDone", { score, total })}
            </Text>
            <Text style={styles.why}>{t("quizDoneText")}</Text>
          </Card>
          <PrimaryButton label={t("replay")} onPress={replay} />
        </>
      )}
    </IntimacyShell>
  );
}

const styles = StyleSheet.create({
  track: { marginTop: 18, height: 8, borderRadius: 4, backgroundColor: colors.tealSoft, overflow: "hidden" },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.teal },
  progress: { marginTop: 8, color: colors.muted, fontSize: 14, fontWeight: "800" },
  card: { marginTop: 14, padding: 20 },
  statement: { marginTop: 4, color: colors.ink, fontSize: 22, lineHeight: 31, fontWeight: "900" },
  answers: { marginTop: 24, flexDirection: "row", gap: 10 },
  answer: {
    flex: 1,
    minHeight: 76,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  answerText: { color: colors.ink, fontSize: 17, fontWeight: "900" },
  verdict: { marginTop: 18, flexDirection: "row", alignItems: "center", gap: 8 },
  verdictText: { flex: 1, color: colors.ink, fontSize: 16, fontWeight: "900" },
  why: { marginTop: 8, color: colors.inkSoft, fontSize: 16, lineHeight: 25 },
  more: { marginTop: 10, minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 },
  moreText: { color: colors.teal, fontSize: 15, fontWeight: "900" },
});
