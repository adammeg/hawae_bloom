import { useEffect, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { Label, PrimaryButton } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, Page } from "@/components/ui";
import { tJourneys } from "@/src/i18n/texts/journeys";
import { tTools as t } from "@/src/i18n/texts/pregnancy-tools";
import { pregnancyProgress } from "@/src/lib/care-timeline";
import { formatFullDate } from "@/src/lib/dates";
import {
  addMovement,
  CONTRACTION_MAX_MS,
  contractionAlert,
  lastHourSummary,
  minutesBetween,
  toggleContraction,
} from "@/src/lib/pregnancy-tools";
import { useCycle } from "@/src/state/cycle-context";
import { useJournals } from "@/src/state/journals-context";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";

export default function PregnancyToolsScreen() {
  const { settings } = useCycle();
  const { journals, update, ready } = useJournals();
  const { emergency } = usePreferences();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const lmp = settings.pregnancyLastPeriodStart;
  const weeks = (lmp ? pregnancyProgress(lmp)?.weeks : null) ?? null;
  const session = journals.movements[0];
  const open = session && !session.endedAt && now - session.startedAt <= 2 * 3_600_000 ? session : null;
  const past = journals.movements.filter((item) => item !== open).slice(0, 5);
  const last = journals.contractions[0];
  const running = !!last && !last.endedAt && now - last.startedAt <= CONTRACTION_MAX_MS;
  const summary = lastHourSummary(journals.contractions, now);
  const alert = contractionAlert(summary, weeks);

  function tapMovement() {
    const time = Date.now();
    setNow(time);
    update((current) => ({ ...current, movements: addMovement(current.movements, time) }));
  }

  function finishSession() {
    update((current) => ({
      ...current,
      movements: current.movements.map((item, index) => (index === 0 ? { ...item, endedAt: Date.now() } : item)),
    }));
  }

  function tapContraction() {
    const time = Date.now();
    setNow(time);
    update((current) => ({ ...current, contractions: toggleContraction(current.contractions, time) }));
  }

  const call = (
    <Pressable
      accessibilityRole="button"
      onPress={() => void Linking.openURL(`tel:${emergency.medical}`)}
      style={styles.call}
    >
      <Text style={styles.callText}>{tJourneys("call", { label: emergency.medicalLabel })}</Text>
    </Pressable>
  );

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <ScreenHeader eyebrow={t("eyebrow")} title={t("title")} accent={t("accent")} />
          <Text style={styles.text}>{t("intro")}</Text>

          <Label>{t("movements")}</Label>
          <Card>
            <Text style={styles.text}>{t("movementsText")}</Text>
            <Text style={styles.warn}>{t("lessMoving")}</Text>
            {call}
            <PrimaryButton label={t("felt")} disabled={!ready} onPress={tapMovement} />
            {open ? (
              <View accessibilityLiveRegion="polite">
                <Text style={styles.big}>
                  {t("count", { count: open.count, minutes: minutesBetween(open.startedAt, now) })}
                </Text>
                {open.tenthAt ? (
                  <Text style={styles.text}>
                    {t("tenth", { minutes: minutesBetween(open.startedAt, open.tenthAt) })}
                  </Text>
                ) : null}
                <Pressable accessibilityRole="button" onPress={finishSession} style={styles.secondary}>
                  <Text style={styles.secondaryText}>{t("finish")}</Text>
                </Pressable>
              </View>
            ) : null}
            {past.length ? (
              <View style={styles.history}>
                <Text style={styles.subtitle}>{t("history")}</Text>
                {past.map((item) => (
                  <Text key={item.id} style={styles.small}>
                    {t("session", {
                      date: formatFullDate(new Date(item.startedAt)),
                      count: item.count,
                      minutes: minutesBetween(item.startedAt, item.tenthAt ?? item.endedAt ?? item.startedAt),
                    })}
                  </Text>
                ))}
              </View>
            ) : null}
          </Card>

          <Label>{t("contractions")}</Label>
          <Card>
            <Text style={styles.text}>{t("contractionsText")}</Text>
            <PrimaryButton label={running ? t("stop") : t("start")} disabled={!ready} onPress={tapContraction} />
            {running ? <Text style={styles.big}>{Math.floor((now - last.startedAt) / 1000)} s</Text> : null}
            {summary.count ? (
              <View>
                <Text style={styles.big}>{t("lastHour", { count: summary.count })}</Text>
                {summary.averageSeconds !== null ? (
                  <Text style={styles.text}>{t("duration", { seconds: summary.averageSeconds })}</Text>
                ) : null}
                {summary.averageIntervalMinutes !== null ? (
                  <Text style={styles.text}>{t("interval", { minutes: summary.averageIntervalMinutes })}</Text>
                ) : null}
              </View>
            ) : null}
            {alert ? (
              <Text accessibilityRole="alert" style={styles.warn}>
                {t(alert)}
              </Text>
            ) : null}
            <Text style={styles.warn}>{t("always")}</Text>
            {call}
          </Card>

          <Pressable
            accessibilityRole="button"
            onPress={() => update((current) => ({ ...current, movements: [], contractions: [] }))}
            style={styles.secondary}
          >
            <Text style={styles.secondaryText}>{t("erase")}</Text>
          </Pressable>
          <Text style={styles.small}>{t("private")}</Text>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  text: { marginTop: 6, color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  warn: { marginTop: 10, color: colors.danger, fontSize: 14, fontWeight: "800", lineHeight: 21 },
  big: { marginTop: 12, color: colors.ink, fontSize: 18, fontWeight: "900" },
  subtitle: { color: colors.ink, fontSize: 14, fontWeight: "900" },
  history: { marginTop: 14 },
  small: { marginTop: 6, color: colors.muted, fontSize: 12, lineHeight: 18 },
  call: {
    marginTop: 10,
    minHeight: 46,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  callText: { color: colors.danger, fontSize: 14, fontWeight: "900" },
  secondary: { marginTop: 10, minHeight: 44, alignItems: "center", justifyContent: "center" },
  secondaryText: { color: colors.teal, fontSize: 14, fontWeight: "900" },
});
