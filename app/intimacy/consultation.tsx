import { useLocalSearchParams } from "expo-router";
import { Pressable, Share, StyleSheet, Text, View } from "react-native";
import { IntimacyShell, SectionHeading, useIntimacy } from "@/components/intimacy-ui";
import { Check, Label, Notes, PrimaryButton } from "@/components/journey-ui";
import { Card } from "@/components/ui";
import { INTIMACY_TOPICS } from "@/src/data/intimacy-tools";
import { tIntimacy as t } from "@/src/i18n/texts/intimacy";
import { consultationText, pick, toggle } from "@/src/lib/intimacy";
import { colors } from "@/src/theme/colors";

/** Her questions and words for a consultation. Nothing leaves the phone unless she shares it. */
export default function ConsultationScreen() {
  const params = useLocalSearchParams<{ topics?: string }>();
  const { intimacy, change } = useIntimacy();
  const chosen = params.topics?.split(",") ?? intimacy.checkIns[0]?.topics ?? [];
  const first = INTIMACY_TOPICS.filter((topic) => chosen.includes(topic.id));
  const others = INTIMACY_TOPICS.filter((topic) => !chosen.includes(topic.id));
  const message = consultationText(intimacy, {
    heading: t("messageHeading"),
    questions: t("messageQuestions"),
    notes: t("messageNotes"),
  });

  const group = (topics: typeof INTIMACY_TOPICS) =>
    topics.map((topic) => (
      <Card key={topic.id} style={styles.card}>
        <Text style={styles.topic}>{pick(topic.label)}</Text>
        {Object.entries(topic.questions).map(([id, text]) => (
          <Check
            key={id}
            label={pick(text)}
            value={intimacy.questions.includes(id)}
            onChange={() => change((current) => ({ ...current, questions: toggle(current.questions, id) }))}
          />
        ))}
      </Card>
    ));

  return (
    <IntimacyShell title={t("consultHead")} accent={t("consultAccent")} intro={t("consultIntro")}>
      {first.length ? <SectionHeading>{t("forYou")}</SectionHeading> : null}
      {group(first)}
      <SectionHeading>{t("allQuestions")}</SectionHeading>
      {group(others)}
      <Notes
        label={t("notesLabel")}
        value={intimacy.notes}
        onChange={(notes) => change((current) => ({ ...current, notes }))}
        placeholder={t("notesPlaceholder")}
      />
      <Label>{t("preview")}</Label>
      <Card style={styles.preview}>
        <Text style={[styles.previewText, !message && styles.muted]}>{message ?? t("previewEmpty")}</Text>
      </Card>
      <PrimaryButton
        label={t("share")}
        disabled={!message}
        onPress={() => void Share.share({ message: message! }).catch(() => undefined)}
      />
      {message ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => change((current) => ({ ...current, questions: [], notes: "" }))}
          style={styles.clear}
        >
          <Text style={styles.clearText}>{t("clear")}</Text>
        </Pressable>
      ) : null}
      <SectionHeading>{t("rightsTitle")}</SectionHeading>
      <View>
        {(["right1", "right2", "right3", "right4"] as const).map((key) => (
          <Text key={key} style={styles.right}>
            • {t(key)}
          </Text>
        ))}
      </View>
    </IntimacyShell>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 10 },
  topic: { color: colors.roseDeep, fontSize: 15, lineHeight: 21, fontWeight: "900" },
  preview: { backgroundColor: colors.tealMist, shadowOpacity: 0 },
  previewText: { color: colors.ink, fontSize: 15, lineHeight: 24 },
  muted: { color: colors.muted },
  clear: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  clearText: { color: colors.danger, fontSize: 14, fontWeight: "900" },
  right: { marginBottom: 7, color: colors.inkSoft, fontSize: 15, lineHeight: 23 },
});
