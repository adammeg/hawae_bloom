import { useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { ListenButtons } from "@/components/listen-buttons";
import { Check, Label } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, DemoNotice, Page } from "@/components/ui";
import {
  RAMADAN_GUIDE_SLUG,
  RAMADAN_TEXTS,
  RAMADAN_TOPICS,
  type RamadanTopic,
  ramadanSections,
} from "@/shared/catalog/ramadan";
import { REF } from "@/shared/catalog/references";
import type { EducationContent } from "@/shared/types";
import { LANGUAGE } from "@/src/i18n/core";
import { tJourneys } from "@/src/i18n/texts/journeys";
import { tRamadan as t } from "@/src/i18n/texts/ramadan";
import { academyContentPath } from "@/src/lib/academy";
import { formatFullDate } from "@/src/lib/dates";
import { localizedWarningSigns } from "@/src/lib/localized-contents";
import { nextRamadan } from "@/src/lib/ramadan";
import { useApiResource } from "@/src/lib/use-api";
import { useCycle } from "@/src/state/cycle-context";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";

const SITUATIONS = RAMADAN_TOPICS.filter((topic) => topic !== "general") as Exclude<RamadanTopic, "general">[];

/** Ramadan guidance by situation. The selection stays on this screen: it is health data. */
export default function RamadanScreen() {
  const { settings } = useCycle();
  const { emergency } = usePreferences();
  const [selected, setSelected] = useState<RamadanTopic[]>(() =>
    settings.careMode === "pregnancy" ? ["pregnancy"] : settings.deliveredAt ? ["breastfeeding"] : [],
  );
  const period = nextRamadan();
  const sections = ramadanSections(LANGUAGE);
  const warningSigns = localizedWarningSigns(RAMADAN_GUIDE_SLUG);

  // Reviewed only if the published sheet is exactly the text bundled in this app.
  const published = useApiResource<{ content: EducationContent }>(academyContentPath(RAMADAN_GUIDE_SLUG)).data?.content;
  const reviewer =
    published?.status === "published" && JSON.stringify(published.sections) === JSON.stringify(sections)
      ? published.reviewer
      : undefined;

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <ScreenHeader eyebrow={t("eyebrow")} title={t("title")} accent={t("accent")} />
          {period ? (
            <Card style={styles.top}>
              <Text style={styles.count}>
                {period.ongoing ? t("ongoing") : t("countdown", { days: period.daysUntil })}
              </Text>
              <Text style={styles.text}>
                {t("dates", { start: formatFullDate(period.start), end: formatFullDate(period.end) })}
              </Text>
            </Card>
          ) : null}
          {reviewer ? (
            <Text style={styles.small}>{t("reviewed", { reviewer })}</Text>
          ) : (
            <DemoNotice title={t("inReview")}>{t("inReviewText")}</DemoNotice>
          )}

          <ListenButtons slug={RAMADAN_GUIDE_SLUG} content={{ ...RAMADAN_TEXTS[LANGUAGE], sections, warningSigns }} />

          <Label>{t("situation")}</Label>
          <Card>
            <Text style={styles.text}>{t("situationText")}</Text>
            {SITUATIONS.map((topic) => (
              <Check
                key={topic}
                label={t(topic)}
                value={selected.includes(topic)}
                onChange={(checked) =>
                  setSelected((current) => (checked ? [...current, topic] : current.filter((value) => value !== topic)))
                }
              />
            ))}
          </Card>

          <Label>{t("advice")}</Label>
          {RAMADAN_TOPICS.map((topic, index) =>
            topic === "general" || selected.includes(topic) ? (
              <Card key={topic} style={styles.section}>
                <Text style={styles.subtitle}>{sections[index]!.heading}</Text>
                <Text style={styles.text}>{sections[index]!.body}</Text>
              </Card>
            ) : null,
          )}

          <Label>{t("stop")}</Label>
          <Card style={styles.warning}>
            {warningSigns.map((sign) => (
              <Text key={sign} style={styles.text}>
                • {sign}
              </Text>
            ))}
            <Text style={styles.small}>{t("urgent")}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void Linking.openURL(`tel:${emergency.medical}`)}
              style={styles.call}
            >
              <Text style={styles.callText}>{tJourneys("call", { label: emergency.medicalLabel })}</Text>
            </Pressable>
          </Card>
          <Text style={styles.small}>
            {t("sources", {
              list: [REF.idfDarRamadan, REF.ramadanPregnancyReview, REF.ramadanOffspring, REF.ramadanHumanMilk]
                .map((reference) => reference.organisation)
                .join(", "),
            })}
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  top: { marginTop: 14, marginBottom: 10 },
  count: { color: colors.ink, fontSize: 18, fontWeight: "900" },
  section: { marginBottom: 10 },
  subtitle: { marginBottom: 6, color: colors.ink, fontSize: 15, fontWeight: "900" },
  text: { color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  small: { marginTop: 10, color: colors.muted, fontSize: 12, lineHeight: 18 },
  warning: { gap: 6 },
  call: {
    marginTop: 8,
    minHeight: 46,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  callText: { color: colors.danger, fontSize: 14, fontWeight: "900" },
});
