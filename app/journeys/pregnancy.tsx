import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { AcademyLink, Label, Notes, PrimaryButton, Scale } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, DemoNotice, Page } from "@/components/ui";
import { EDUCATION_CONTENTS_BY_SLUG } from "@/shared/catalog";
import { PREGNANCY_GUIDE_SLUG, pregnancyGuideSections, pregnancyWeekGuide } from "@/shared/catalog/pregnancy-weeks";
import type { EducationContent } from "@/shared/types";
import { useApiResource } from "@/src/lib/use-api";
import { transitionToPostpartum } from "@/shared/life-stages";
import { pregnancyLmpError, pregnancyProgress } from "@/src/lib/care-timeline";
import { addDays, formatFullDate, toIsoDate } from "@/src/lib/dates";
import { upsertEntry } from "@/src/lib/journals";
import { formatFrenchInputDate, localDateKey, parseFrenchDate } from "@/src/lib/reminders";
import { useBloom } from "@/src/state/bloom-context";
import { useCycle } from "@/src/state/cycle-context";
import { useJournals } from "@/src/state/journals-context";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";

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
  const [datingError, setDatingError] = useState("");
  const [ending, setEnding] = useState<null | "birth" | "stop">(null);
  const [birthDate, setBirthDate] = useState(formatFrenchInputDate(new Date()));
  const [endError, setEndError] = useState("");

  const lmp = settings.pregnancyLastPeriodStart;
  const progress = lmp ? pregnancyProgress(lmp) : null;
  const guide = progress ? pregnancyWeekGuide(progress.weeks) : undefined;
  // The guide counts as reviewed only if the published content is exactly the text bundled in this app.
  const published = useApiResource<{ content: EducationContent }>(`/v1/academy/${PREGNANCY_GUIDE_SLUG}`).data?.content;
  const guideReview =
    published?.status === "published" &&
    published.reviewer &&
    sameSections(published.sections, pregnancyGuideSections())
      ? published
      : null;
  const warningSigns = EDUCATION_CONTENTS_BY_SLUG.get("pregnancy-warning-signs")?.warningSigns ?? [];

  function confirmClinicianDating() {
    const dueDate = parseFrenchDate(dueDateInput);
    if (!dueDate) return setDatingError("Indiquez la date prévue d’accouchement au format JJ/MM/AAAA.");
    const derivedLmp = addDays(dueDate, -280);
    const error = pregnancyLmpError(derivedLmp);
    if (error) return setDatingError(error);
    updateSettings({ pregnancyLastPeriodStart: toIsoDate(derivedLmp), pregnancyDatingSource: "clinician" });
    setDatingError("");
    setDueDateInput("");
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
    setSaved("Enregistré sur votre téléphone.");
  }

  async function endPregnancy() {
    setEndError("");
    if (ending === "birth") {
      const date = parseFrenchDate(birthDate);
      if (!date || date > new Date()) return setEndError("Indiquez la date de naissance au format JJ/MM/AAAA.");
      updateSettings({
        deliveredAt: localDateKey(date),
        pregnancyLastPeriodStart: null,
        pregnancyDatingSource: "lmp",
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
      updateSettings({ pregnancyLastPeriodStart: null, pregnancyDatingSource: "lmp", careMode: "cycle" });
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
          <ScreenHeader eyebrow="PARCOURS GROSSESSE" title="Semaine après semaine," accent="à votre rythme." />

          {!progress ? (
            <Card style={styles.top}>
              <Text style={styles.text}>
                Votre grossesse n’est pas encore datée. Indiquez le premier jour de vos dernières règles dans l’onglet
                Suivi, ou la date confirmée par votre équipe ci-dessous.
              </Text>
              <PrimaryButton label="Dater ma grossesse" onPress={() => router.push("/(tabs)/cycle" as Href)} />
            </Card>
          ) : (
            <Card style={styles.dating}>
              <Text style={styles.datingLabel}>ÂGE GESTATIONNEL</Text>
              <Text style={styles.datingValue}>
                {progress.weeks} SA + {progress.extraDays} j · T{progress.trimester}
              </Text>
              <Text style={styles.datingText}>
                Soit environ {Math.max(0, progress.weeks - 2)} semaines de développement de l’embryon ou du fœtus (âge
                embryonnaire : environ 2 semaines de moins que les semaines d’aménorrhée).
              </Text>
              <Text style={styles.datingText}>
                Date prévue d’accouchement estimée : {formatFullDate(progress.estimatedDueDate)}.
              </Text>
              <Text style={styles.source}>
                {settings.pregnancyDatingSource === "clinician"
                  ? "Datation confirmée par votre équipe."
                  : "Calcul à partir de vos dernières règles : la datation de votre équipe (échographie) fait foi."}
              </Text>
              {progress.beyondTerm ? (
                <Text style={styles.warn}>Cette datation dépasse 42 semaines : mettez-la à jour.</Text>
              ) : null}
            </Card>
          )}

          <Label>DATATION CONFIRMÉE PAR MON ÉQUIPE (FACULTATIF)</Label>
          <Card>
            <Text style={styles.text}>
              Si votre médecin ou sage-femme vous a donné une date prévue d’accouchement (par exemple après
              l’échographie du premier trimestre), indiquez-la : elle remplace le calcul.
            </Text>
            <TextInput
              accessibilityLabel="Date prévue d’accouchement confirmée"
              value={dueDateInput}
              onChangeText={setDueDateInput}
              placeholder="JJ/MM/AAAA"
              placeholderTextColor={colors.muted}
              keyboardType="numbers-and-punctuation"
              style={styles.input}
            />
            {datingError ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {datingError}
              </Text>
            ) : null}
            <PrimaryButton label="Utiliser cette date" disabled={!dueDateInput} onPress={confirmClinicianDating} />
          </Card>

          {guide ? (
            <>
              <Label>{`CETTE SEMAINE (${guide.fromWeek}–${guide.toWeek} SA)`}</Label>
              {guideReview ? (
                <Text style={styles.small}>
                  Repères relus par {guideReview.reviewer}
                  {guideReview.validatedAt ? ` le ${formatFullDate(guideReview.validatedAt)}` : ""}. Ils ne remplacent
                  pas vos consultations.
                </Text>
              ) : (
                <DemoNotice title="Guide en cours de relecture médicale">
                  Repères généraux, à valider par l’équipe médicale. Ils ne remplacent pas vos consultations.
                </DemoNotice>
              )}
              <Card style={styles.top}>
                <Text style={styles.subtitle}>Le développement</Text>
                <Text style={styles.text}>{guide.development}</Text>
                <Text style={styles.subtitle}>Pour vous</Text>
                <Text style={styles.text}>{guide.forYou}</Text>
                <Text style={styles.subtitle}>Votre suivi</Text>
                <Text style={styles.text}>{guide.followUp}</Text>
                <Text style={styles.references}>
                  Sources : {guide.references.map((reference) => reference.organisation).join(", ")}
                </Text>
              </Card>
            </>
          ) : null}

          <Label>MON JOURNAL DE BIEN-ÊTRE (PRIVÉ)</Label>
          <Card>
            <Text style={styles.text}>
              Vos notes restent sur ce téléphone. Elles ne sont jamais envoyées ni récompensées.
            </Text>
            <Scale
              label="COMMENT VOUS SENTEZ-VOUS AUJOURD’HUI ?"
              value={wellbeing}
              onChange={setWellbeing}
              low="Difficile"
              high="Très bien"
            />
            <Scale label="ÉNERGIE (FACULTATIF)" value={energy} onChange={setEnergy} low="Épuisée" high="En forme" />
            <Notes
              label="NOTES (FACULTATIF)"
              value={notes}
              onChange={setNotes}
              placeholder="Ce qui vous fait du bien, ce qui vous préoccupe…"
            />
            <PrimaryButton label="Enregistrer" disabled={!ready || !wellbeing} onPress={saveEntry} />
            {saved ? <Text style={styles.saved}>{saved}</Text> : null}
            {journals.pregnancy.length ? (
              <Text style={styles.small}>{journals.pregnancy.length} jour(s) noté(s).</Text>
            ) : null}
          </Card>

          <Label>PRÉPARER MA PROCHAINE CONSULTATION</Label>
          <Card>
            <Notes
              label="MES QUESTIONS"
              value={journals.consultationQuestions.pregnancy}
              onChange={(value) =>
                update((current) => ({
                  ...current,
                  consultationQuestions: { ...current.consultationQuestions, pregnancy: value },
                }))
              }
              placeholder="Examens à venir, douleurs, alimentation, travail, préparation à la naissance…"
            />
          </Card>
          <View style={styles.top}>
            <AcademyLink slug="prenatal-exams" title="Les examens prénataux" />
            <AcademyLink slug="pregnancy-changes" title="Les changements du corps" />
            <AcademyLink slug="childbirth-preparation" title="Se préparer à l’accouchement" />
            <AcademyLink slug="breastfeeding-information" title="Nourrir son bébé : s’informer librement" />
          </View>

          <Label>SIGNES D’ALERTE : APPELEZ LA MATERNITÉ SANS ATTENDRE</Label>
          <Card style={styles.warning}>
            {warningSigns.map((sign) => (
              <Text key={sign} style={styles.text}>
                • {sign}
              </Text>
            ))}
            <Text style={styles.small}>
              En urgence : {emergency.medicalLabel} ({emergency.countryLabel}).
            </Text>
          </Card>

          <Label>FIN DU SUIVI DE GROSSESSE</Label>
          <Card>
            {ending === null ? (
              <View style={styles.endActions}>
                <Pressable accessibilityRole="button" onPress={() => setEnding("birth")} style={styles.endButton}>
                  <Ionicons name="heart-outline" size={18} color={colors.teal} />
                  <Text style={styles.endText}>J’ai accouché</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => setEnding("stop")} style={styles.endButton}>
                  <Ionicons name="pause-circle-outline" size={18} color={colors.teal} />
                  <Text style={styles.endText}>Arrêter le suivi de grossesse</Text>
                </Pressable>
              </View>
            ) : ending === "birth" ? (
              <View>
                <Text style={styles.text}>
                  Votre accompagnement passera au parcours post-partum. Vos objets du jardin et vos notes sont
                  conservés.
                </Text>
                <TextInput
                  accessibilityLabel="Date de naissance"
                  value={birthDate}
                  onChangeText={setBirthDate}
                  placeholder="JJ/MM/AAAA"
                  placeholderTextColor={colors.muted}
                  keyboardType="numbers-and-punctuation"
                  style={styles.input}
                />
                {endError ? (
                  <Text accessibilityRole="alert" style={styles.error}>
                    {endError}
                  </Text>
                ) : null}
                <PrimaryButton label="Confirmer et passer au post-partum" onPress={() => void endPregnancy()} />
                <Pressable accessibilityRole="button" onPress={() => setEnding(null)} style={styles.cancel}>
                  <Text style={styles.endText}>Annuler</Text>
                </Pressable>
              </View>
            ) : (
              <View>
                <Text style={styles.text}>
                  Le suivi de grossesse s’arrêtera, sans autre question. Si vous traversez une perte de grossesse,
                  prenez soin de vous : votre médecin, votre sage-femme ou un psychologue peuvent vous accompagner, et
                  vos proches aussi.
                </Text>
                <PrimaryButton label="Arrêter le suivi" onPress={() => void endPregnancy()} />
                <Pressable accessibilityRole="button" onPress={() => setEnding(null)} style={styles.cancel}>
                  <Text style={styles.endText}>Annuler</Text>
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
