import { Redirect } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { familyStyles as styles } from "@/components/family-styles";
import { Label, PrimaryButton } from "@/components/journey-ui";
import { ListenButtons } from "@/components/listen-buttons";
import { Card, DecorativeBackdrop, Page } from "@/components/ui";
import { PILL_SHEET_SLUG, PILL_TEXTS } from "@/shared/catalog/pill";
import { LANGUAGE } from "@/src/i18n/core";
import { tFamily as t } from "@/src/i18n/texts/family";
import { cancelScheduledNotification, scheduleHealthReminder } from "@/src/lib/notifications";
import { localDateKey } from "@/src/lib/reminders";
import { useSheetReviewer } from "@/src/lib/sheet-review";
import { useAuth } from "@/src/state/auth-context";
import { usePatientData } from "@/src/state/patient-data-context";
import { useNotifications } from "@/src/state/use-notifications";

export default function PillScreen() {
  const auth = useAuth();
  const { data, addReminder, updateReminder, deleteReminder } = usePatientData();
  const notifications = useNotifications();
  const current = data.reminders.find((item) => item.type === "medication" && item.title === t("reminderName"));
  const [time, setTime] = useState(current?.time ?? "21:00");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const guide = PILL_TEXTS[LANGUAGE];
  const reviewer = useSheetReviewer(PILL_SHEET_SLUG, guide);

  if (!auth.hydrated) return null;
  if (!auth.user) return <Redirect href="/auth" />;

  async function save() {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return setError(t("wrongTime"));
    setError("");
    setSaving(true);
    try {
      const input = {
        type: "medication" as const,
        title: t("reminderName"),
        time,
        startDate: localDateKey(),
        frequency: "daily" as const,
        enabled: true,
      };
      if (current) await cancelScheduledNotification(current.notificationId);
      const id = current?.id ?? addReminder(input);
      if (current) updateReminder(id, { ...input, notificationId: undefined });
      if (!(await notifications.enable())) return setError(t("noNotification"));
      const notificationId = await scheduleHealthReminder({ ...input, id }, notifications.showDetails);
      if (notificationId) updateReminder(id, { notificationId });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!current) return;
    await cancelScheduledNotification(current.notificationId);
    deleteReminder(current.id);
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader eyebrow={t("pillEyebrow")} title={t("pillHead")} accent={t("pillAccent")} />

          <Label>{t("reminder")}</Label>
          <Card>
            {current?.enabled ? <Text style={styles.big}>{t("active", { time: current.time })}</Text> : null}
            <TextInput
              accessibilityLabel={t("reminderTime")}
              value={time}
              onChangeText={setTime}
              keyboardType="numbers-and-punctuation"
              style={styles.input}
            />
            <Text style={styles.small}>{t("reminderTime")}</Text>
            {error ? (
              <Text accessibilityRole="alert" style={styles.warn}>
                {error}
              </Text>
            ) : null}
            <PrimaryButton
              label={current ? t("update") : t("activate")}
              disabled={saving}
              onPress={() => void save()}
            />
            {current ? (
              <Pressable accessibilityRole="button" onPress={() => void remove()} style={styles.link}>
                <Text style={styles.chipText}>{t("remove")}</Text>
              </Pressable>
            ) : null}
          </Card>

          <Label>{t("missed")}</Label>
          <Text style={styles.small}>{reviewer ? t("pillReviewed", { reviewer }) : t("inReview")}</Text>
          <ListenButtons slug={PILL_SHEET_SLUG} content={guide} />
          {guide.sections.map((section) => (
            <Card key={section.heading} style={styles.card}>
              <Text style={styles.subtitle}>{section.heading}</Text>
              <Text style={styles.text}>{section.body}</Text>
            </Card>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}
