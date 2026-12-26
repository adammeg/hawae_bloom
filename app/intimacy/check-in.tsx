import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { ArticleRow, IntimacyShell, SectionHeading, useIntimacy } from "@/components/intimacy-ui";
import { JasmineLink } from "@/components/jasmine-ui";
import { Alerts, Check, Options, PrimaryButton, Scale } from "@/components/journey-ui";
import { Card } from "@/components/ui";
import { INTIMACY_FLAGS, INTIMACY_TOPICS } from "@/src/data/intimacy-tools";
import { articleById } from "@/src/data/sexual-health";
import { tIntimacy as t } from "@/src/i18n/texts/intimacy";
import { formatFullDate, toIsoDate } from "@/src/lib/dates";
import { articlesFor, pick, saveCheckIn, toggle, worthTalkingAbout } from "@/src/lib/intimacy";
import type { IntimacyCheckIn } from "@/src/lib/journals";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";

type Since = NonNullable<IntimacyCheckIn["since"]>;
const SINCE: Since[] = ["days", "weeks", "months", "always"];

/** She says what matters today and gets reading and questions: no score, no diagnosis. */
export default function CheckInScreen() {
  const { emergency } = usePreferences();
  const { intimacy, change } = useIntimacy();
  const [topics, setTopics] = useState<string[]>([]);
  const [weight, setWeight] = useState<number>();
  const [since, setSince] = useState<Since>();
  const [flags, setFlags] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  const raised = INTIMACY_FLAGS.filter((flag) => flags.includes(flag.id));
  const articles = articlesFor(topics).flatMap((id) => articleById(id) ?? []);
  const edit = <T,>(set: (value: T) => void) => {
    return (value: T) => {
      set(value);
      setSaved(false);
    };
  };

  function save() {
    const date = toIsoDate(new Date());
    change((current) => saveCheckIn(current, { id: date, date, topics, weight, since }));
    setSaved(true);
  }

  return (
    <IntimacyShell title={t("checkInHead")} accent={t("checkInAccent")} intro={t("checkInIntro")}>
      <SectionHeading>{t("chooseTopics")}</SectionHeading>
      {INTIMACY_TOPICS.map((topic) => {
        const active = topics.includes(topic.id);
        return (
          <Pressable
            key={topic.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            onPress={() => edit(setTopics)(toggle(topics, topic.id))}
            style={[styles.topic, active && styles.topicActive]}
          >
            <Ionicons name={topic.icon} size={21} color={active ? "#FFFFFF" : colors.roseDeep} />
            <Text style={[styles.topicText, active && styles.topicTextActive]}>{pick(topic.label)}</Text>
            <Ionicons
              name={active ? "checkmark-circle" : "ellipse-outline"}
              size={22}
              color={active ? "#FFFFFF" : colors.muted}
            />
          </Pressable>
        );
      })}

      <SectionHeading hint={t("flagsHint")}>{t("flagsLabel")}</SectionHeading>
      <Card>
        {INTIMACY_FLAGS.map((flag) => (
          <Check
            key={flag.id}
            label={pick(flag.label)}
            value={flags.includes(flag.id)}
            onChange={() => setFlags(toggle(flags, flag.id))}
          />
        ))}
        <Alerts alerts={raised.map((flag) => ({ level: flag.level, message: pick(flag.advice) }))} />
        {raised.some((flag) => flag.helpline) ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => void Linking.openURL(`tel:${emergency.violenceHelpline}`)}
            style={styles.helpline}
          >
            <Ionicons name="call-outline" size={18} color={colors.teal} />
            <Text style={styles.helplineText}>{t("helpline", { number: emergency.violenceHelpline })}</Text>
          </Pressable>
        ) : null}
      </Card>

      {topics.length ? (
        <>
          <Scale
            label={t("weightLabel")}
            value={weight}
            onChange={edit(setWeight)}
            low={t("weightLow")}
            high={t("weightHigh")}
          />
          <Options
            label={t("sinceLabel")}
            value={since}
            options={SINCE.map((value) => ({ value, label: t(`since_${value}`) }))}
            onChange={edit(setSince)}
          />
          <Card style={styles.result}>
            <Text accessibilityRole="header" style={styles.resultTitle}>
              {t("resultTitle")}
            </Text>
            <Text style={styles.resultText}>
              {worthTalkingAbout({ weight, since }) ? t("resultTalk") : t("resultSoft")}
            </Text>
            <PrimaryButton
              label={t("addQuestions")}
              onPress={() => router.push(`/intimacy/consultation?topics=${topics.join(",")}` as Href)}
            />
          </Card>
          <SectionHeading>{t("resultArticles")}</SectionHeading>
          {topics.includes("impossible") ? (
            <View style={styles.path}>
              <JasmineLink />
            </View>
          ) : null}
          {articles.map((article) => (
            <ArticleRow key={article.id} article={article} />
          ))}
          {saved ? (
            <Text accessibilityRole="alert" style={styles.saved}>
              {t("saved")}
            </Text>
          ) : (
            <PrimaryButton label={t("save")} onPress={save} />
          )}
        </>
      ) : null}

      {intimacy.checkIns.length ? <SectionHeading>{t("history")}</SectionHeading> : null}
      {intimacy.checkIns.map((entry) => {
        const day = formatFullDate(new Date(`${entry.date}T12:00:00`));
        return (
          <Card key={entry.id} style={styles.entry}>
            <View style={styles.entryCopy}>
              <Text style={styles.entryDate}>{day}</Text>
              <Text style={styles.entryText}>
                {INTIMACY_TOPICS.filter((topic) => entry.topics.includes(topic.id))
                  .map((topic) => pick(topic.label))
                  .join(" · ")}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("deleteEntry", { date: day })}
              onPress={() => {
                change((current) => ({
                  ...current,
                  checkIns: current.checkIns.filter((item) => item.id !== entry.id),
                }));
                setSaved(false);
              }}
              style={styles.delete}
            >
              <Ionicons name="trash-outline" size={19} color={colors.muted} />
            </Pressable>
          </Card>
        );
      })}
    </IntimacyShell>
  );
}

const styles = StyleSheet.create({
  topic: {
    marginBottom: 8,
    minHeight: 54,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.paper,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  // Fixed deep rose in both themes, so the white text stays readable.
  topicActive: { backgroundColor: "#A94866", borderColor: "#A94866" },
  topicText: { flex: 1, color: colors.ink, fontSize: 15, lineHeight: 21, fontWeight: "800" },
  topicTextActive: { color: "#FFFFFF" },
  helpline: { marginTop: 10, minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 },
  helplineText: { flex: 1, color: colors.teal, fontSize: 15, fontWeight: "900" },
  path: { marginBottom: 10 },
  result: { marginTop: 24, backgroundColor: colors.tealMist, shadowOpacity: 0 },
  resultTitle: { color: colors.teal, fontSize: 17, fontWeight: "900" },
  resultText: { marginTop: 6, color: colors.ink, fontSize: 15, lineHeight: 23 },
  saved: { marginTop: 16, textAlign: "center", color: colors.teal, fontSize: 15, fontWeight: "900" },
  entry: { marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 8 },
  entryCopy: { flex: 1 },
  entryDate: { color: colors.ink, fontSize: 14, fontWeight: "900" },
  entryText: { marginTop: 3, color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  delete: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
