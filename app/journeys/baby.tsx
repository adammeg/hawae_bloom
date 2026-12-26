import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { familyStyles as styles } from "@/components/family-styles";
import { Check, Label, PrimaryButton } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, Page } from "@/components/ui";
import { VACCINE_AGES, VACCINE_NAMES, VACCINE_SHEET_SLUG, vaccineSheetText } from "@/shared/catalog/vaccines";
import { DATE_LOCALE, LANGUAGE } from "@/src/i18n/core";
import { tFamily as t } from "@/src/i18n/texts/family";
import { tJourneys } from "@/src/i18n/texts/journeys";
import { addFeed, lastDay, vaccineSchedule } from "@/src/lib/baby";
import { formatFullDate, toIsoDate } from "@/src/lib/dates";
import type { Feed } from "@/src/lib/journals";
import { formatFrenchInputDate, parseFrenchDate } from "@/src/lib/reminders";
import { useSheetReviewer } from "@/src/lib/sheet-review";
import { useCycle } from "@/src/state/cycle-context";
import { useJournals } from "@/src/state/journals-context";

const KINDS = ["left", "right", "bottle", "diaper"] as const;
/** Read when she taps, never while the screen renders. */
const clock = () => Date.now();

export default function BabyScreen() {
  const { settings } = useCycle();
  const { journals, update, ready } = useJournals();
  const { baby } = journals;
  const birth = baby.birthDate ?? settings.deliveredAt ?? null;
  const [birthInput, setBirthInput] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const reviewer = useSheetReviewer(VACCINE_SHEET_SLUG, vaccineSheetText(LANGUAGE));
  const day = lastDay(baby.feeds, now);

  const change = (patch: (current: typeof baby) => Partial<typeof baby>) =>
    update((current) => ({ ...current, baby: { ...current.baby, ...patch(current.baby) } }));

  function record(kind: Feed["kind"]) {
    const at = clock();
    setNow(at);
    change((current) => ({ feeds: addFeed(current.feeds, kind, at) }));
  }

  function saveBirth() {
    const date = parseFrenchDate(birthInput);
    if (!date || date > new Date()) return setError(t("birthError"));
    setError("");
    setBirthInput("");
    change(() => ({ birthDate: toIsoDate(date) }));
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader eyebrow={t("babyEyebrow")} title={t("babyHead")} accent={t("babyAccent")} />

          <Label>{t("today")}</Label>
          <Card>
            <Text style={styles.big}>{t("summary", { feeds: day.feeds, diapers: day.diapers })}</Text>
            {day.lastFeedAt ? (
              <Text style={styles.text}>
                {t("lastFeed", {
                  time: new Date(day.lastFeedAt).toLocaleTimeString(DATE_LOCALE, {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                })}
              </Text>
            ) : null}
            <View style={styles.row}>
              {KINDS.map((kind) => (
                <Pressable
                  key={kind}
                  accessibilityRole="button"
                  disabled={!ready}
                  onPress={() => record(kind)}
                  style={styles.chip}
                >
                  <Text style={styles.chipText}>{t(kind)}</Text>
                </Pressable>
              ))}
            </View>
            {baby.feeds.length ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => change((current) => ({ feeds: current.feeds.slice(1) }))}
                style={styles.link}
              >
                <Text style={styles.chipText}>{t("undo")}</Text>
              </Pressable>
            ) : null}
            <Text style={styles.warn}>{t("babyAlert")}</Text>
          </Card>

          <Label>{t("vaccines")}</Label>
          <Card>
            <Text style={reviewer ? styles.small : styles.warn}>
              {reviewer ? t("vaccineReviewed", { reviewer }) : t("vaccineCheck")}
            </Text>
            <TextInput
              accessibilityLabel={t("birth")}
              value={birthInput}
              onChangeText={setBirthInput}
              placeholder={birth ? formatFrenchInputDate(new Date(`${birth}T12:00:00`)) : tJourneys("datePlaceholder")}
              keyboardType="numbers-and-punctuation"
              style={styles.input}
            />
            <Text style={styles.small}>{t("birth")}</Text>
            {error ? (
              <Text accessibilityRole="alert" style={styles.warn}>
                {error}
              </Text>
            ) : null}
            <PrimaryButton label={t("saveBirth")} disabled={!ready || !birthInput} onPress={saveBirth} />
          </Card>

          {birth
            ? vaccineSchedule(birth).map((visit) => (
                <Card key={visit.id} style={styles.card}>
                  <Text style={styles.subtitle}>
                    {VACCINE_AGES[LANGUAGE](visit.months)} · {formatFullDate(visit.date)}
                  </Text>
                  <Text style={styles.text}>
                    {visit.vaccines.map((vaccine) => VACCINE_NAMES[LANGUAGE][vaccine]).join(", ")}
                  </Text>
                  <Check
                    label={t("done")}
                    value={baby.vaccinesDone.includes(visit.id)}
                    onChange={(done) =>
                      change((current) => ({
                        vaccinesDone: done
                          ? [...current.vaccinesDone, visit.id]
                          : current.vaccinesDone.filter((id) => id !== visit.id),
                      }))
                    }
                  />
                </Card>
              ))
            : null}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}
