import { router, type Href } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { AcademyLink, Alerts, Check, Label, Notes, Options, PrimaryButton, Scale } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, Page } from "@/components/ui";
import { daysBetween, formatFullDate, fromIsoDate } from "@/src/lib/dates";
import { menopauseAlerts, summariseMenopause, upsertEntry, type MenopauseEntry } from "@/src/lib/journals";
import { buildMenopauseReportHtml, shareMenopauseReport } from "@/src/lib/menopause-report";
import { localDateKey } from "@/src/lib/reminders";
import { useCycle } from "@/src/state/cycle-context";
import { useJournals } from "@/src/state/journals-context";
import { colors } from "@/src/theme/colors";

const PHASES = [
  {
    title: "Périménopause",
    text: "La transition : cycles irréguliers, bouffées de chaleur possibles. Elle dure souvent plusieurs années, et une grossesse reste possible.",
  },
  {
    title: "Ménopause",
    text: "Elle est confirmée après coup, au bout de 12 mois consécutifs sans règles (en moyenne vers 51 ans). L'âge seul ne permet pas de la diagnostiquer.",
  },
  {
    title: "Post-ménopause",
    text: "Les années qui suivent : la prévention osseuse et cardiovasculaire prend toute sa place. Tout saignement doit être signalé.",
  },
];

export default function MenopauseJourneyScreen() {
  const { settings } = useCycle();
  const { journals, update, ready } = useJournals();
  const today = localDateKey();
  const existing = journals.menopause.find((entry) => entry.date === today);
  const [draft, setDraft] = useState<Omit<MenopauseEntry, "id" | "date">>(
    existing ?? {
      hotFlashes: 0,
      hotFlashIntensity: 0,
      sleepQuality: 3,
      mood: 3,
      vaginalDryness: false,
      painDuringSex: false,
      urinaryUrgency: false,
      bleeding: false,
    },
  );
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [saved, setSaved] = useState<MenopauseEntry | null>(null);
  const [reportError, setReportError] = useState("");

  // Reuses the period history already stored by the app (no duplicate data).
  const lastPeriod = settings.periodHistory[0] ?? null;
  const monthsWithoutPeriod = lastPeriod ? Math.floor(daysBetween(fromIsoDate(lastPeriod), new Date()) / 30.44) : null;
  const summary = summariseMenopause(journals.menopause, today, 90);
  const set = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  function save() {
    const entry: MenopauseEntry = { id: today, date: today, ...draft, notes: notes.trim() || undefined };
    update((current) => ({ ...current, menopause: upsertEntry(current.menopause, entry) }));
    setSaved(entry);
  }

  async function shareReport() {
    if (!summary) return;
    setReportError("");
    try {
      await shareMenopauseReport(
        buildMenopauseReportHtml({
          firstName: settings.firstName,
          summary,
          lastPeriod,
          questions: journals.consultationQuestions.menopause,
        }),
      );
    } catch {
      setReportError("Le résumé n'a pas pu être généré. Réessayez.");
    }
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader eyebrow="PÉRIMÉNOPAUSE ET MÉNOPAUSE" title="Une nouvelle saison," accent="en confiance." />

          <View style={styles.phases}>
            {PHASES.map((phase) => (
              <Card key={phase.title} style={styles.phase}>
                <Text style={styles.phaseTitle}>{phase.title}</Text>
                <Text style={styles.text}>{phase.text}</Text>
              </Card>
            ))}
          </View>

          <Label>TRANSITION MENSTRUELLE</Label>
          <Card>
            <Text style={styles.text}>
              {lastPeriod
                ? `Dernières règles enregistrées : ${formatFullDate(lastPeriod)} (${elapsedLabel(lastPeriod)}).`
                : "Aucune date de règles enregistrée. Vous pouvez les noter dans le calendrier de l'onglet Suivi."}
            </Text>
            <Text style={styles.small}>
              Ce repère vous aide à préparer la consultation : seule votre médecin peut confirmer la ménopause.
            </Text>
            <PrimaryButton label="Ouvrir le calendrier" onPress={() => router.push("/(tabs)/cycle" as Href)} />
          </Card>

          <Label>MON JOURNAL DU JOUR (PRIVÉ)</Label>
          <Card>
            <Options
              label="BOUFFÉES DE CHALEUR AUJOURD'HUI"
              value={String(draft.hotFlashes >= 10 ? 10 : draft.hotFlashes >= 5 ? 5 : draft.hotFlashes >= 1 ? 1 : 0)}
              onChange={(value) => set("hotFlashes", Number(value ?? 0))}
              options={[
                { value: "0", label: "Aucune" },
                { value: "1", label: "1 à 4" },
                { value: "5", label: "5 à 9" },
                { value: "10", label: "10 ou plus" },
              ]}
            />
            <Options
              label="INTENSITÉ"
              value={String(draft.hotFlashIntensity)}
              onChange={(value) => set("hotFlashIntensity", Number(value ?? 0))}
              options={[
                { value: "0", label: "—" },
                { value: "1", label: "Légère" },
                { value: "2", label: "Gênante" },
                { value: "3", label: "Très gênante" },
              ]}
            />
            <Scale
              label="QUALITÉ DU SOMMEIL"
              value={draft.sleepQuality}
              onChange={(value) => set("sleepQuality", value)}
              low="Très mauvaise"
              high="Très bonne"
            />
            <Scale
              label="HUMEUR"
              value={draft.mood}
              onChange={(value) => set("mood", value)}
              low="Difficile"
              high="Bien"
            />
            <Label>SYMPTÔMES GÉNITO-URINAIRES (FACULTATIF)</Label>
            <Check
              label="Sécheresse vaginale"
              value={draft.vaginalDryness}
              onChange={(value) => set("vaginalDryness", value)}
            />
            <Check
              label="Douleurs pendant les rapports"
              value={draft.painDuringSex}
              onChange={(value) => set("painDuringSex", value)}
            />
            <Check
              label="Envies pressantes ou fréquentes d'uriner"
              value={draft.urinaryUrgency}
              onChange={(value) => set("urinaryUrgency", value)}
            />
            <Check label="Saignement aujourd'hui" value={draft.bleeding} onChange={(value) => set("bleeding", value)} />
            <Notes
              label="NOTES (FACULTATIF)"
              value={notes}
              onChange={setNotes}
              placeholder="Déclencheurs, ce qui aide, autres symptômes…"
            />
            <PrimaryButton label="Enregistrer" disabled={!ready} onPress={save} />
            {saved ? (
              <>
                <Text style={styles.saved}>Enregistré sur votre téléphone.</Text>
                <Alerts alerts={menopauseAlerts(saved, monthsWithoutPeriod)} />
              </>
            ) : null}
          </Card>

          <Label>MON RÉSUMÉ POUR MA GYNÉCOLOGUE</Label>
          <Card>
            {summary ? (
              <>
                <Text style={styles.text}>Sur les {summary.days} jours renseignés depuis 90 jours :</Text>
                <Text style={styles.text}>• {summary.averageHotFlashes} bouffée(s) de chaleur par jour en moyenne</Text>
                <Text style={styles.text}>
                  • Sommeil {summary.averageSleepQuality}/5 · humeur {summary.averageMood}/5
                </Text>
                <Text style={styles.text}>
                  • Symptômes génito-urinaires :{" "}
                  {summary.daysWithVaginalDryness + summary.daysWithPainDuringSex + summary.daysWithUrinaryUrgency}{" "}
                  jour(s) noté(s)
                </Text>
                <Notes
                  label="MES QUESTIONS"
                  value={journals.consultationQuestions.menopause}
                  onChange={(value) =>
                    update((current) => ({
                      ...current,
                      consultationQuestions: { ...current.consultationQuestions, menopause: value },
                    }))
                  }
                  placeholder="Ce qui me gêne le plus, mes antécédents, les options de prise en charge…"
                />
                <PrimaryButton label="Générer et partager le résumé (PDF)" onPress={() => void shareReport()} />
                {reportError ? <Text style={styles.error}>{reportError}</Text> : null}
                <Text style={styles.small}>
                  Vous choisissez avec qui le partager. Le résumé décrit vos notes, sans interprétation médicale.
                </Text>
              </>
            ) : (
              <Text style={styles.text}>Remplissez votre journal quelques jours pour générer un résumé.</Text>
            )}
          </Card>

          <Label>COMPRENDRE ET PRÉPARER</Label>
          <AcademyLink slug="perimenopause-hormones" title="Les changements hormonaux de la périménopause" />
          <AcademyLink slug="hot-flashes" title="Les bouffées de chaleur" />
          <AcademyLink slug="menopause-sleep" title="Mieux dormir pendant la transition" />
          <AcademyLink slug="bone-health" title="Prendre soin de ses os" />
          <AcademyLink slug="cardiovascular-prevention" title="Protéger son cœur" />
          <AcademyLink slug="genitourinary-symptoms" title="Les symptômes génito-urinaires" />
          <AcademyLink slug="sexual-wellness-menopause" title="Vie intime et ménopause" />
          <AcademyLink
            slug="menopause-treatments"
            title="Les options de prise en charge (à discuter en consultation)"
          />
          <AcademyLink slug="physical-activity" title="Bouger au quotidien" />
          <Text style={styles.small}>
            Hawae Bloom ne recommande aucun traitement : leur choix se fait avec votre médecin, après une évaluation de
            votre santé.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  phases: { marginTop: 14, gap: 8 },
  phase: { padding: 14 },
  phaseTitle: { color: colors.teal, fontSize: 15, fontWeight: "900", marginBottom: 4 },
  text: { marginTop: 2, color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  small: { marginTop: 8, color: colors.muted, fontSize: 12, lineHeight: 17 },
  saved: { marginTop: 8, color: colors.teal, fontSize: 13, fontWeight: "800" },
  error: { marginTop: 8, color: colors.danger, fontSize: 13, fontWeight: "700" },
});

/** "aujourd'hui", "il y a 12 jours", "il y a environ 3 mois": never "0 mois". */
function elapsedLabel(isoDate: string): string {
  const days = Math.max(0, daysBetween(fromIsoDate(isoDate), new Date()));
  if (days === 0) return "aujourd’hui";
  if (days < 45) return `il y a ${days} jour${days > 1 ? "s" : ""}`;
  return `il y a environ ${Math.round(days / 30.44)} mois`;
}
