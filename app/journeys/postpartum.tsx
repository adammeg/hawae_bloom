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
    if (!date || date > new Date()) return setBirthError("Indiquez la date de naissance au format JJ/MM/AAAA.");
    updateSettings({ deliveredAt: localDateKey(date) });
    setBirthError("");
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader eyebrow="PARCOURS POST-PARTUM" title="Prendre soin de vous," accent="aussi." />

          {weeks === null ? (
            <Card style={styles.top}>
              <Text style={styles.text}>
                Indiquez la date de naissance pour adapter les repères (elle reste sur votre téléphone).
              </Text>
              <TextInput
                accessibilityLabel="Date de naissance"
                value={birthInput}
                onChangeText={setBirthInput}
                placeholder="JJ/MM/AAAA"
                placeholderTextColor={colors.muted}
                keyboardType="numbers-and-punctuation"
                style={styles.input}
              />
              {birthError ? (
                <Text accessibilityRole="alert" style={styles.error}>
                  {birthError}
                </Text>
              ) : null}
              <PrimaryButton label="Enregistrer" onPress={setBirth} />
            </Card>
          ) : (
            <Card style={styles.hero}>
              <Text style={styles.heroLabel}>DEPUIS LA NAISSANCE</Text>
              <Text style={styles.heroValue}>
                {weeks === 0 ? "Première semaine" : `${weeks} semaine${weeks > 1 ? "s" : ""}`}
              </Text>
              <Text style={styles.heroText}>
                {weeks < 6
                  ? "Les lochies (saignements) diminuent progressivement sur 4 à 6 semaines. Reposez-vous dès que possible et acceptez l’aide proposée."
                  : weeks < 12
                    ? "C’est la période de la visite postnatale : récupération, contraception, périnée et moral sont au programme."
                    : "Chaque récupération a son rythme. N’hésitez pas à reparler de vos douleurs, de votre périnée ou de votre moral."}
              </Text>
            </Card>
          )}

          <Label>MON JOURNAL (PRIVÉ)</Label>
          <Card>
            <Text style={styles.text}>
              Il n’y a pas de bonne ou de mauvaise réponse. Vos notes restent sur ce téléphone.
            </Text>
            <Scale
              label="MON MORAL AUJOURD’HUI"
              value={draft.mood}
              onChange={(mood) => setDraft((current) => ({ ...current, mood }))}
              low="Très difficile"
              high="Bien"
            />
            <Options
              label="SAIGNEMENTS (FACULTATIF)"
              value={draft.bleeding}
              onChange={(bleeding) => setDraft((current) => ({ ...current, bleeding }))}
              options={[
                { value: "none", label: "Aucun" },
                { value: "light", label: "Légers" },
                { value: "moderate", label: "Modérés" },
                { value: "heavy", label: "Très abondants" },
              ]}
            />
            <Options
              label="DOULEUR (FACULTATIF)"
              value={draft.pain === undefined ? undefined : String(draft.pain >= 8 ? 8 : draft.pain >= 4 ? 4 : 0)}
              onChange={(value) =>
                setDraft((current) => ({ ...current, pain: value === undefined ? undefined : Number(value) }))
              }
              options={[
                { value: "0", label: "Peu ou pas" },
                { value: "4", label: "Modérée" },
                { value: "8", label: "Forte" },
              ]}
            />
            <Options
              label="SOMMEIL LA NUIT DERNIÈRE (FACULTATIF)"
              value={draft.sleepHours === undefined ? undefined : String(draft.sleepHours)}
              onChange={(value) =>
                setDraft((current) => ({ ...current, sleepHours: value === undefined ? undefined : Number(value) }))
              }
              options={[
                { value: "3", label: "Moins de 4 h" },
                { value: "5", label: "4 à 6 h" },
                { value: "7", label: "Plus de 6 h" },
              ]}
            />
            <Options
              label="ALIMENTATION DU BÉBÉ (FACULTATIF, SI VOUS LE SOUHAITEZ)"
              value={draft.feeding}
              onChange={(feeding) => setDraft((current) => ({ ...current, feeding }))}
              options={[
                { value: "breast", label: "Allaitement" },
                { value: "bottle", label: "Biberon" },
                { value: "mixed", label: "Les deux" },
              ]}
            />
            <Text style={styles.small}>Toutes les façons de nourrir son bébé méritent du soutien.</Text>
            <Notes
              label="NOTES (FACULTATIF)"
              value={notes}
              onChange={setNotes}
              placeholder="Cicatrice, fatigue, aide reçue, ce qui vous ferait du bien…"
            />
            <PrimaryButton label="Enregistrer" disabled={!ready || !draft.mood} onPress={save} />
            {saved ? (
              <>
                <Text style={styles.saved}>Enregistré sur votre téléphone.</Text>
                <Alerts alerts={postpartumAlerts(saved)} />
              </>
            ) : null}
          </Card>

          <Label>MORAL : VOUS N’ÊTES PAS SEULE</Label>
          <Card>
            <Text style={styles.text}>
              Le baby blues est fréquent et passe en général en moins de deux semaines. Une tristesse qui dure, un
              épuisement, une anxiété importante ou la sensation de ne pas y arriver peuvent être une dépression du
              post-partum : elle se soigne, et ce n’est la faute de personne.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void Linking.openURL(`tel:${emergency.medical}`)}
              style={styles.call}
            >
              <Text style={styles.callText}>
                Idées noires ou envie de vous faire du mal : appelez le {emergency.medicalLabel}
              </Text>
            </Pressable>
          </Card>

          <View style={styles.top}>
            <AcademyLink slug="baby-blues-ppd" title="Baby blues et dépression du post-partum" />
            <AcademyLink slug="postpartum-recovery" title="La récupération physique et les lochies" />
            <AcademyLink slug="pelvic-floor" title="La rééducation du périnée" />
            <AcademyLink slug="infant-feeding" title="Nourrir son bébé : allaitement, biberon ou les deux" />
          </View>

          <Label>PRÉPARER LA VISITE POSTNATALE</Label>
          <Card>
            <Notes
              label="MES QUESTIONS"
              value={journals.consultationQuestions.postpartum}
              onChange={(value) =>
                update((current) => ({
                  ...current,
                  consultationQuestions: { ...current.consultationQuestions, postpartum: value },
                }))
              }
              placeholder="Cicatrice, saignements, périnée, contraception, sommeil, moral…"
            />
          </Card>

          <Label>SIGNES D’ALERTE : APPELEZ LES URGENCES</Label>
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
            <Text style={styles.linkText}>Reprendre le suivi du cycle quand vous le souhaitez, depuis le profil.</Text>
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
  warning: { backgroundColor: "#FFF1F4", gap: 4 },
  link: { marginTop: 18, minHeight: 44, justifyContent: "center" },
  linkText: { color: colors.teal, fontSize: 13, fontWeight: "800", textDecorationLine: "underline" },
});
