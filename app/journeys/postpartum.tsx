import { router, type Href } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { AcademyLink, Alerts, Label, Notes, Options, PrimaryButton, Scale } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, Page } from "@/components/ui";
import { EDUCATION_CONTENTS_BY_SLUG } from "@/shared/catalog";
import { daysBetween, fromIsoDate } from "@/src/lib/dates";
import { postpartumAlerts, upsertEntry, type PostpartumEntry } from "@/src/lib/journals";
import { formatFrenchInputDate, localDateKey, parseFrenchDate } from "@/src/lib/reminders";
import { useCycle } from "@/src/state/cycle-context";
import { useJournals } from "@/src/state/journals-context";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";
import { tJourneys as t } from "@/src/i18n/texts/journeys";

export default function PostpartumJourneyScreen() {
  const { settings, updateSettings } = useCycle();
  const { journals, update, ready } = useJournals();
  const { emergency } = usePreferences();
  const today = localDateKey();
  const existing = journals.postpartum.find((entry) => entry.date === today);
  const [draft, setDraft] = useState<Partial<PostpartumEntry>>(existing ?? {});
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [saved, setSaved] = useState<PostpartumEntry | null>(null);
  const [birthInput, setBirthInput] = useState(formatFrenchInputDate(new Date()));
  const [birthError, setBirthError] = useState("");

  const weeks = settings.deliveredAt
    ? Math.floor(daysBetween(fromIsoDate(settings.deliveredAt), new Date()) / 7)
    : null;
  const warningSigns = EDUCATION_CONTENTS_BY_SLUG.get("postpartum-warning-signs")?.warningSigns ?? [];

  function save() {
    if (!draft.mood) return;
    const entry: PostpartumEntry = {
      id: today,
      date: today,
      mood: draft.mood,
      sleepHours: draft.sleepHours,
      bleeding: draft.bleeding,
      pain: draft.pain,
      feeding: draft.feeding,
      notes: notes.trim() || undefined,
    };
    update((current) => ({ ...current, postpartum: upsertEntry(current.postpartum, entry) }));
    setSaved(entry);
  }

  function setBirth() {
    const date = parseFrenchDate(birthInput);
    if (!date || date > new Date()) return setBirthError(t("birthDateError"));
    updateSettings({ deliveredAt: localDateKey(date) });
    setBirthError("");
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader eyebrow={t("ppEyebrow")} title={t("ppTitle")} accent={t("ppAccent")} />

          {weeks === null ? (
            <Card style={styles.top}>
              <Text style={styles.text}>{t("ppBirthIntro")}</Text>
              <TextInput
                accessibilityLabel={t("birthDate")}
                value={birthInput}
                onChangeText={setBirthInput}
                placeholder={t("datePlaceholder")}
                placeholderTextColor={colors.muted}
                keyboardType="numbers-and-punctuation"
                style={styles.input}
              />
              {birthError ? (
                <Text accessibilityRole="alert" style={styles.error}>
                  {birthError}
                </Text>
              ) : null}
              <PrimaryButton label={t("save")} onPress={setBirth} />
            </Card>
          ) : (
            <Card style={styles.hero}>
              <Text style={styles.heroLabel}>{t("sinceBirth")}</Text>
              <Text style={styles.heroValue}>{weeks === 0 ? t("firstWeek") : t("weeks", { weeks })}</Text>
              <Text style={styles.heroText}>{weeks < 6 ? t("ppEarly") : weeks < 12 ? t("ppVisit") : t("ppLater")}</Text>
            </Card>
          )}

          <Label>{t("ppJournal")}</Label>
          <Card>
            <Text style={styles.text}>{t("ppJournalText")}</Text>
            <Scale
              label={t("moodToday")}
              value={draft.mood}
              onChange={(mood) => setDraft((current) => ({ ...current, mood }))}
              low={t("veryHard")}
              high={t("well")}
            />
            <Options
              label={t("bleeding")}
              value={draft.bleeding}
              onChange={(bleeding) => setDraft((current) => ({ ...current, bleeding }))}
              options={[
                { value: "none", label: t("bleedingNone") },
                { value: "light", label: t("bleedingLight") },
                { value: "moderate", label: t("bleedingModerate") },
                { value: "heavy", label: t("bleedingHeavy") },
              ]}
            />
            <Options
              label={t("pain")}
              value={draft.pain === undefined ? undefined : String(draft.pain >= 8 ? 8 : draft.pain >= 4 ? 4 : 0)}
              onChange={(value) =>
                setDraft((current) => ({ ...current, pain: value === undefined ? undefined : Number(value) }))
              }
              options={[
                { value: "0", label: t("painLow") },
                { value: "4", label: t("painModerate") },
                { value: "8", label: t("painStrong") },
              ]}
            />
            <Options
              label={t("sleepLastNight")}
              value={draft.sleepHours === undefined ? undefined : String(draft.sleepHours)}
              onChange={(value) =>
                setDraft((current) => ({ ...current, sleepHours: value === undefined ? undefined : Number(value) }))
              }
              options={[
                { value: "3", label: t("sleepUnder4") },
                { value: "5", label: t("sleep4to6") },
                { value: "7", label: t("sleepOver6") },
              ]}
            />
            <Options
              label={t("feeding")}
              value={draft.feeding}
              onChange={(feeding) => setDraft((current) => ({ ...current, feeding }))}
              options={[
                { value: "breast", label: t("breast") },
                { value: "bottle", label: t("bottle") },
                { value: "mixed", label: t("mixed") },
              ]}
            />
            <Text style={styles.small}>{t("feedingSupport")}</Text>
            <Notes label={t("notesOptional")} value={notes} onChange={setNotes} placeholder={t("ppNotesPlaceholder")} />
            <PrimaryButton label={t("save")} disabled={!ready || !draft.mood} onPress={save} />
            {saved ? <Text style={styles.saved}>{t("saved")}</Text> : null}
            <Alerts alerts={postpartumAlerts(draft)} />
          </Card>

          <Label>{t("notAlone")}</Label>
          <Card>
            <Text style={styles.text}>{t("notAloneText")}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void Linking.openURL(`tel:${emergency.medical}`)}
              style={styles.call}
            >
              <Text style={styles.callText}>{t("darkThoughts", { label: emergency.medicalLabel })}</Text>
            </Pressable>
          </Card>

          <View style={styles.top}>
            <AcademyLink slug="baby-blues-ppd" title={t("linkBabyBlues")} />
            <AcademyLink slug="postpartum-recovery" title={t("linkRecovery")} />
            <AcademyLink slug="pelvic-floor" title={t("linkPelvic")} />
            <AcademyLink slug="infant-feeding" title={t("linkFeeding")} />
          </View>

          <Label>{t("postnatalVisit")}</Label>
          <Card>
            <Notes
              label={t("myQuestions")}
              value={journals.consultationQuestions.postpartum}
              onChange={(value) =>
                update((current) => ({
                  ...current,
                  consultationQuestions: { ...current.consultationQuestions, postpartum: value },
                }))
              }
              placeholder={t("ppQuestionsPlaceholder")}
            />
          </Card>

          <Label>{t("ppWarning")}</Label>
          <Card style={styles.warning}>
            {warningSigns.map((sign) => (
              <Text key={sign} style={styles.text}>
                • {sign}
              </Text>
            ))}
          </Card>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/profile" as Href)}
            style={styles.link}
          >
            <Text style={styles.linkText}>{t("resumeCycle")}</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  top: { marginTop: 14 },
  text: { color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  small: { marginTop: 6, color: colors.muted, fontSize: 12, lineHeight: 17 },
  hero: { marginTop: 14, backgroundColor: colors.tealDeep },
  heroLabel: { color: "#D7E8E5", fontSize: 12, fontWeight: "900", letterSpacing: 0.8 },
  heroValue: { marginTop: 4, color: "#FFFFFF", fontSize: 24, fontWeight: "900" },
  heroText: { marginTop: 6, color: "#E3EFED", fontSize: 14, lineHeight: 20 },
  input: {
    marginTop: 10,
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    paddingHorizontal: 12,
    color: colors.ink,
    fontSize: 15,
  },
  error: { marginTop: 8, color: colors.danger, fontSize: 13, fontWeight: "700" },
  saved: { marginTop: 8, color: colors.teal, fontSize: 13, fontWeight: "800" },
  call: { marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: "#9E2F48" },
  callText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900", lineHeight: 20 },
  warning: { backgroundColor: colors.dangerSoft, gap: 4 },
  link: { marginTop: 18, minHeight: 44, justifyContent: "center" },
  linkText: { color: colors.teal, fontSize: 13, fontWeight: "800", textDecorationLine: "underline" },
});
