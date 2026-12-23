import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { AcademyLink, Label, Notes, PrimaryButton, Scale } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, DemoNotice, Page } from "@/components/ui";
import { PREGNANCY_GUIDE_SLUG } from "@/shared/catalog/pregnancy-weeks";
import {
  localizedGuideSections,
  localizedPregnancyWeekGuide,
  localizedWarningSigns,
} from "@/src/lib/localized-contents";
import type { EducationContent } from "@/shared/types";
import { useApiResource } from "@/src/lib/use-api";
import { transitionToPostpartum } from "@/shared/life-stages";
import { PREGNANCY_SITUATIONS, pregnancyLmpError, pregnancyProgress } from "@/src/lib/care-timeline";
import { tTransitions } from "@/src/i18n/texts/transitions";
import { tTools } from "@/src/i18n/texts/pregnancy-tools";
import { deliveryLandmarkText } from "@/src/lib/delivery-landmark-text";
import { addDays, formatFullDate, toIsoDate } from "@/src/lib/dates";
import { upsertEntry } from "@/src/lib/journals";
import { formatFrenchInputDate, localDateKey, parseFrenchDate } from "@/src/lib/reminders";
import { useBloom } from "@/src/state/bloom-context";
import { useCycle } from "@/src/state/cycle-context";
import { useJournals } from "@/src/state/journals-context";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";
import { tJourneys as t } from "@/src/i18n/texts/journeys";
import { academyContentPath } from "@/src/lib/academy";
import { EMBRYO_AGES, lmpFromTransfer, type EmbryoAge } from "@/src/lib/life-transitions";

/** Doctors count the due date at 41 or 40 SA: the right one is needed to find the age of the pregnancy. */
const DUE_DATE_WEEKS = [41, 40];

export default function PregnancyJourneyScreen() {
  const { settings, updateSettings } = useCycle();
  const { journals, update, ready } = useJournals();
  const bloom = useBloom();
  const { emergency } = usePreferences();
  const today = localDateKey();
  const todayEntry = journals.pregnancy.find((entry) => entry.date === today);
  const [wellbeing, setWellbeing] = useState(todayEntry?.wellbeing);
  const [energy, setEnergy] = useState(todayEntry?.energy);
  const [notes, setNotes] = useState(todayEntry?.notes ?? "");
  const [saved, setSaved] = useState("");
  const [dueDateInput, setDueDateInput] = useState("");
  const [dueDateWeeks, setDueDateWeeks] = useState(DUE_DATE_WEEKS[0]!);
  const [datingError, setDatingError] = useState("");
  const params = useLocalSearchParams<{ ending?: string }>();
  const [ending, setEnding] = useState<null | "birth" | "stop">(params.ending === "birth" ? "birth" : null);
  const [transferInput, setTransferInput] = useState(
    settings.pmaTimelineEnabled ? formatFrenchInputDate(new Date(`${settings.pmaProcedureDate}T12:00:00`)) : "",
  );
  const [embryoAge, setEmbryoAge] = useState<EmbryoAge>(settings.pmaProtocolType === "iiu" ? 0 : 5);
  const [transferError, setTransferError] = useState("");
  const [birthDate, setBirthDate] = useState(formatFrenchInputDate(new Date()));
  const [endError, setEndError] = useState("");

  const lmp = settings.pregnancyLastPeriodStart;
  const progress = lmp ? pregnancyProgress(lmp) : null;
  const guide = progress ? localizedPregnancyWeekGuide(progress.weeks) : undefined;
  // The guide counts as reviewed only if the published content is exactly the text bundled in this app.
  const published = useApiResource<{ content: EducationContent }>(academyContentPath(PREGNANCY_GUIDE_SLUG)).data
    ?.content;
  const guideReview =
    published?.status === "published" &&
    published.reviewer &&
    sameSections(published.sections, localizedGuideSections())
      ? published
      : null;
  const warningSigns = localizedWarningSigns("pregnancy-warning-signs");

  function confirmClinicianDating() {
    const dueDate = parseFrenchDate(dueDateInput);
    if (!dueDate) return setDatingError(t("dueDateError"));
    const derivedLmp = addDays(dueDate, -dueDateWeeks * 7);
    const error = pregnancyLmpError(derivedLmp);
    if (error) return setDatingError(error);
    updateSettings({ pregnancyLastPeriodStart: toIsoDate(derivedLmp), pregnancyDatingSource: "clinician" });
    setDatingError("");
    setDueDateInput("");
  }

  function confirmTransferDating() {
    const transfer = parseFrenchDate(transferInput);
    if (!transfer) return setTransferError(t("transferDateError"));
    const lmp = lmpFromTransfer(toIsoDate(transfer), embryoAge);
    const error = pregnancyLmpError(new Date(`${lmp}T12:00:00`));
    if (error) return setTransferError(error);
    updateSettings({ pregnancyLastPeriodStart: lmp, pregnancyDatingSource: "transfer" });
    setTransferError("");
  }

  function saveEntry() {
    if (!wellbeing) return;
    update((current) => ({
      ...current,
      pregnancy: upsertEntry(current.pregnancy, {
        id: today,
        date: today,
        wellbeing,
        energy,
        notes: notes.trim() || undefined,
      }),
    }));
    setSaved(t("saved"));
  }

  async function endPregnancy() {
    setEndError("");
    if (ending === "birth") {
      const date = parseFrenchDate(birthDate);
      if (!date || date > new Date()) return setEndError(t("birthDateError"));
      updateSettings({
        deliveredAt: localDateKey(date),
        pregnancyLastPeriodStart: null,
        pregnancyDatingSource: "lmp",
        pregnancySituation: "standard",
        careMode: "cycle",
      });
      // Life-stage interests follow, only if the user shares them for missions.
      if (bloom.profile?.personalisationConsent && bloom.profile.lifeStages.includes("pregnancy")) {
        await bloom
          .saveProfile({ lifeStages: transitionToPostpartum(bloom.profile.lifeStages) })
          .catch(() => undefined);
      }
      router.replace("/journeys/postpartum" as Href);
    } else {
      // Cycle predictions wait for the first period after the pregnancy.
      updateSettings({
        pregnancyLastPeriodStart: null,
        pregnancyDatingSource: "lmp",
        pregnancySituation: "standard",
        careMode: "cycle",
        pregnancyEndedAt: localDateKey(),
      });
      if (bloom.profile?.personalisationConsent && bloom.profile.lifeStages.includes("pregnancy")) {
        await bloom
          .saveProfile({ lifeStages: bloom.profile.lifeStages.filter((stage) => stage !== "pregnancy") })
          .catch(() => undefined);
      }
      router.replace("/journeys" as Href);
    }
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader eyebrow={t("pregEyebrow")} title={t("pregTitle")} accent={t("pregAccent")} />

          {!progress ? (
            <Card style={styles.top}>
              <Text style={styles.text}>{t("notDated")}</Text>
              <PrimaryButton label={t("datePregnancy")} onPress={() => router.push("/(tabs)/cycle" as Href)} />
            </Card>
          ) : (
            <Card style={styles.dating}>
              <Text style={styles.datingLabel}>{t("gestationalAge")}</Text>
              <Text style={styles.datingValue}>
                {t("gestationalValue", {
                  weeks: progress.weeks,
                  days: progress.extraDays,
                  trimester: progress.trimester,
                })}
              </Text>
              <Text style={styles.datingText}>{t("embryonicAge", { weeks: Math.max(0, progress.weeks - 2) })}</Text>
              <Text style={styles.datingText}>
                {deliveryLandmarkText(settings.pregnancyLastPeriodStart!, settings.pregnancySituation, formatFullDate)}
              </Text>
              <Text style={styles.source}>
                {settings.pregnancyDatingSource === "clinician"
                  ? t("datingClinician")
                  : settings.pregnancyDatingSource === "transfer"
                    ? t("datingTransfer")
                    : t("datingLmp")}
              </Text>
              {progress.beyondTerm ? <Text style={styles.warn}>{t("beyond42")}</Text> : null}
            </Card>
          )}

          <Label>{t("confirmedDating")}</Label>
          <Card>
            <Text style={styles.text}>{t("confirmedDatingText")}</Text>
            <TextInput
              accessibilityLabel={t("confirmedDueDate")}
              value={dueDateInput}
              onChangeText={setDueDateInput}
              placeholder={t("datePlaceholder")}
              placeholderTextColor={colors.muted}
              keyboardType="numbers-and-punctuation"
              style={styles.input}
            />
            <Text style={styles.small}>{tTransitions("dueDateCountedAt")}</Text>
            <View style={styles.chips}>
              {DUE_DATE_WEEKS.map((weeks) => (
                <Pressable
                  key={weeks}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: dueDateWeeks === weeks }}
                  onPress={() => setDueDateWeeks(weeks)}
                  style={[styles.chip, dueDateWeeks === weeks && styles.chipActive]}
                >
                  <Text style={[styles.chipText, dueDateWeeks === weeks && styles.chipTextActive]}>
                    {tTransitions("ageWeeks", { weeks })}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.small}>{tTransitions("dueDateCountedHint")}</Text>
            {datingError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {datingError}
              </Text>
            ) : null}
            <PrimaryButton label={t("useDate")} disabled={!dueDateInput} onPress={confirmClinicianDating} />
          </Card>

          <Label>{tTransitions("situationLabel")}</Label>
          <Card>
            <Text style={styles.text}>{tTransitions("situationText")}</Text>
            <View style={styles.chips}>
              {PREGNANCY_SITUATIONS.map((situation) => (
                <Pressable
                  key={situation}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: settings.pregnancySituation === situation }}
                  onPress={() => updateSettings({ pregnancySituation: situation })}
                  style={[styles.chip, settings.pregnancySituation === situation && styles.chipActive]}
                >
                  <Text style={[styles.chipText, settings.pregnancySituation === situation && styles.chipTextActive]}>
                    {tTransitions(`situation_${situation}`)}
                  </Text>
                </Pressable>
              ))}
            </View>
            {lmp ? <Text style={styles.small}>{tTransitions("situationNote")}</Text> : null}
          </Card>

          <Label>{t("transferDating")}</Label>
          <Card>
            <Text style={styles.text}>{t("transferDatingText")}</Text>
            <TextInput
              accessibilityLabel={t("transferDate")}
              value={transferInput}
              onChangeText={setTransferInput}
              placeholder={t("datePlaceholder")}
              placeholderTextColor={colors.muted}
              keyboardType="numbers-and-punctuation"
              style={styles.input}
            />
            <View style={styles.chips}>
              {EMBRYO_AGES.map((age) => (
                <Pressable
                  key={age}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: embryoAge === age }}
                  onPress={() => setEmbryoAge(age)}
                  style={[styles.chip, embryoAge === age && styles.chipActive]}
                >
                  <Text style={[styles.chipText, embryoAge === age && styles.chipTextActive]}>
                    {age === 0 ? t("insemination") : t("embryoDay", { day: age })}
                  </Text>
                </Pressable>
              ))}
            </View>
            {transferError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {transferError}
              </Text>
            ) : null}
            <PrimaryButton label={t("useTransfer")} disabled={!transferInput} onPress={confirmTransferDating} />
          </Card>

          {guide ? (
            <>
              <Label>{t("thisWeek", { from: guide.fromWeek, to: guide.toWeek })}</Label>
              {guideReview ? (
                <Text style={styles.small}>
                  {t("reviewedBy", {
                    reviewer: guideReview.reviewer ?? "",
                    date: guideReview.validatedAt
                      ? t("reviewedOn", { date: formatFullDate(guideReview.validatedAt) })
                      : "",
                  })}
                </Text>
              ) : (
                <DemoNotice title={t("guideInReview")}>{t("guideInReviewText")}</DemoNotice>
              )}
              <Card style={styles.top}>
                <Text style={styles.subtitle}>{t("development")}</Text>
                <Text style={styles.text}>{guide.development}</Text>
                <Text style={styles.subtitle}>{t("forYou")}</Text>
                <Text style={styles.text}>{guide.forYou}</Text>
                <Text style={styles.subtitle}>{t("followUp")}</Text>
                <Text style={styles.text}>{guide.followUp}</Text>
                <Text style={styles.references}>
                  {t("sources", { list: guide.references.map((reference) => reference.organisation).join(", ") })}
                </Text>
              </Card>
            </>
          ) : null}

          <PrimaryButton label={tTools("link")} onPress={() => router.push("/journeys/pregnancy-tools" as Href)} />

          <Label>{t("wellbeingJournal")}</Label>
          <Card>
            <Text style={styles.text}>{t("wellbeingJournalText")}</Text>
            <Scale
              label={t("howFeel")}
              value={wellbeing}
              onChange={setWellbeing}
              low={t("hard")}
              high={t("veryWell")}
            />
            <Scale label={t("energy")} value={energy} onChange={setEnergy} low={t("exhausted")} high={t("fit")} />
            <Notes
              label={t("notesOptional")}
              value={notes}
              onChange={setNotes}
              placeholder={t("pregNotesPlaceholder")}
            />
            <PrimaryButton label={t("save")} disabled={!ready || !wellbeing} onPress={saveEntry} />
            {saved ? <Text style={styles.saved}>{saved}</Text> : null}
            {journals.pregnancy.length ? (
              <Text style={styles.small}>{t("daysNoted", { count: journals.pregnancy.length })}</Text>
            ) : null}
          </Card>

          <Label>{t("prepareNext")}</Label>
          <Card>
            <Notes
              label={t("myQuestions")}
              value={journals.consultationQuestions.pregnancy}
              onChange={(value) =>
                update((current) => ({
                  ...current,
                  consultationQuestions: { ...current.consultationQuestions, pregnancy: value },
                }))
              }
              placeholder={t("pregQuestionsPlaceholder")}
            />
          </Card>
          <View style={styles.top}>
            <AcademyLink slug="prenatal-exams" title={t("linkPrenatal")} />
            <AcademyLink slug="pregnancy-changes" title={t("linkChanges")} />
            <AcademyLink slug="childbirth-preparation" title={t("linkBirthPrep")} />
            <AcademyLink slug="breastfeeding-information" title={t("linkFeedingInfo")} />
          </View>

          <Label>{t("pregWarning")}</Label>
          <Card style={styles.warning}>
            {warningSigns.map((sign) => (
              <Text key={sign} style={styles.text}>
                • {sign}
              </Text>
            ))}
            <Text style={styles.small}>
              {t("inEmergency", { label: emergency.medicalLabel, country: emergency.countryLabel })}
            </Text>
          </Card>

          <Label>{t("endPregnancy")}</Label>
          <Card>
            {ending === null ? (
              <View style={styles.endActions}>
                <Pressable accessibilityRole="button" onPress={() => setEnding("birth")} style={styles.endButton}>
                  <Ionicons name="heart-outline" size={18} color={colors.teal} />
                  <Text style={styles.endText}>{t("gaveBirth")}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => setEnding("stop")} style={styles.endButton}>
                  <Ionicons name="pause-circle-outline" size={18} color={colors.teal} />
                  <Text style={styles.endText}>{t("stopPregnancy")}</Text>
                </Pressable>
              </View>
            ) : ending === "birth" ? (
              <View>
                <Text style={styles.text}>{t("toPostpartumText")}</Text>
                <TextInput
                  accessibilityLabel={t("birthDate")}
                  value={birthDate}
                  onChangeText={setBirthDate}
                  placeholder={t("datePlaceholder")}
                  placeholderTextColor={colors.muted}
                  keyboardType="numbers-and-punctuation"
                  style={styles.input}
                />
                {endError ? (
                  <Text accessibilityRole="alert" style={styles.error}>
                    {endError}
                  </Text>
                ) : null}
                <PrimaryButton label={t("confirmPostpartum")} onPress={() => void endPregnancy()} />
                <Pressable accessibilityRole="button" onPress={() => setEnding(null)} style={styles.cancel}>
                  <Text style={styles.endText}>{t("cancel")}</Text>
                </Pressable>
              </View>
            ) : (
              <View>
                <Text style={styles.text}>{t("stopText")}</Text>
                <PrimaryButton label={t("stop")} onPress={() => void endPregnancy()} />
                <Pressable accessibilityRole="button" onPress={() => setEnding(null)} style={styles.cancel}>
                  <Text style={styles.endText}>{t("cancel")}</Text>
                </Pressable>
              </View>
            )}
          </Card>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: {
    maxWidth: "100%",
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 8,
    justifyContent: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.tealSoft, borderColor: colors.teal },
  chipText: { color: colors.inkSoft, fontSize: 14, fontWeight: "700" },
  chipTextActive: { color: colors.teal },
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  top: { marginTop: 14 },
  text: { color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  small: { marginTop: 8, color: colors.muted, fontSize: 12 },
  subtitle: { marginTop: 10, color: colors.teal, fontSize: 15, fontWeight: "900" },
  references: { marginTop: 10, color: colors.muted, fontSize: 12 },
  dating: { marginTop: 14, backgroundColor: colors.tealDeep },
  datingLabel: { color: "#D7E8E5", fontSize: 12, fontWeight: "900", letterSpacing: 0.8 },
  datingValue: { marginTop: 4, color: "#FFFFFF", fontSize: 26, fontWeight: "900" },
  datingText: { marginTop: 6, color: "#E3EFED", fontSize: 14, lineHeight: 20 },
  source: { marginTop: 8, color: "#F4D6DA", fontSize: 13, fontWeight: "800" },
  warn: { marginTop: 8, color: "#FFD7DF", fontSize: 13, fontWeight: "900" },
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
  warning: { backgroundColor: colors.dangerSoft, gap: 4 },
  endActions: { gap: 8 },
  endButton: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  endText: { color: colors.teal, fontSize: 14, fontWeight: "900" },
  cancel: { marginTop: 10, minHeight: 44, alignItems: "center", justifyContent: "center" },
});

/** Compares field by field: the database may store JSON keys in another order. */
function sameSections(a: EducationContent["sections"], b: EducationContent["sections"]) {
  return (
    a.length === b.length &&
    a.every((section, index) => section.heading === b[index].heading && section.body === b[index].body)
  );
}
