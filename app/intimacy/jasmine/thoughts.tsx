import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SectionHeading } from "@/components/intimacy-ui";
import { JasmineStepShell, useJasmine } from "@/components/jasmine-ui";
import { Notes, PrimaryButton } from "@/components/journey-ui";
import { Card } from "@/components/ui";
import { THOUGHT_CARDS } from "@/src/data/jasmine-path";
import { formatNumber } from "@/src/i18n/core";
import { tJasmine as t } from "@/src/i18n/texts/jasmine";
import { pick } from "@/src/lib/intimacy";
import { colors } from "@/src/theme/colors";

/** Catch an automatic thought and answer it. Any reply may be tried again: nothing is counted. */
export default function ThoughtsScreen() {
  const { path, changePath } = useJasmine();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const card = THOUGHT_CARDS[index];
  const reply = chosen === null ? undefined : card?.replies[chosen];

  return (
    <JasmineStepShell step="thoughts" intro={t("thoughtsIntro")} canFinish={index > 0 || reply?.kind === "gentle"}>
      {card ? (
        <Card style={styles.card}>
          <Text style={styles.progress}>
            {t("thoughtProgress", { current: formatNumber(index + 1), total: formatNumber(THOUGHT_CARDS.length) })}
          </Text>
          <View style={styles.bubble}>
            <Text accessibilityRole="header" style={styles.thought}>
              {pick(card.thought)}
            </Text>
          </View>
          {card.replies.map((item, position) => {
            const active = chosen === position;
            const gentle = active && item.kind === "gentle";
            return (
              <Pressable
                key={item.text.fr}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                onPress={() => setChosen(position)}
                style={[styles.reply, active && styles.replyActive, gentle && styles.replyGentle]}
              >
                <Text style={[styles.replyText, gentle && styles.replyTextGentle]}>{pick(item.text)}</Text>
                {gentle ? <Ionicons name="flower" size={20} color="#FFFFFF" /> : null}
              </Pressable>
            );
          })}
          {reply ? (
            <Text accessibilityLiveRegion="polite" style={styles.answer}>
              {t(`reply_${reply.kind}`)}
            </Text>
          ) : null}
          {reply?.kind === "gentle" ? (
            <PrimaryButton
              label={t("next")}
              onPress={() => {
                setChosen(null);
                setIndex(index + 1);
              }}
            />
          ) : null}
        </Card>
      ) : null}

      <SectionHeading hint={t("ownHint")}>{t("ownTitle")}</SectionHeading>
      <Notes
        label={t("ownLabel")}
        value={path.thought}
        onChange={(thought) => changePath((current) => ({ ...current, thought: thought.slice(0, 500) }))}
        placeholder={t("ownPlaceholder")}
      />
      <Notes
        label={t("newLabel")}
        value={path.reply}
        onChange={(text) => changePath((current) => ({ ...current, reply: text.slice(0, 500) }))}
        placeholder={t("newPlaceholder")}
      />
    </JasmineStepShell>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 18 },
  progress: { color: colors.muted, fontSize: 14, fontWeight: "800" },
  bubble: {
    marginTop: 12,
    marginBottom: 14,
    padding: 18,
    borderRadius: 24,
    borderBottomStartRadius: 6,
    backgroundColor: colors.roseSoft,
  },
  thought: { color: colors.ink, fontSize: 20, lineHeight: 29, fontWeight: "900" },
  reply: {
    marginBottom: 9,
    minHeight: 54,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.paper,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  replyActive: { borderColor: colors.gold, backgroundColor: colors.warningSoft },
  // Fixed deep teal in both themes, so the white text stays readable.
  replyGentle: { borderColor: "#0A5C5C", backgroundColor: "#0A5C5C" },
  replyText: { flex: 1, color: colors.ink, fontSize: 16, lineHeight: 24 },
  replyTextGentle: { color: "#FFFFFF", fontWeight: "800" },
  answer: { marginTop: 4, color: colors.inkSoft, fontSize: 15, lineHeight: 23 },
});
