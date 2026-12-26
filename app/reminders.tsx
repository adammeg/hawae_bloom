import { Ionicons } from "@expo/vector-icons";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionButton, Card, DecorativeBackdrop, Eyebrow, LoadingView, Page } from "@/components/ui";
import { cancelScheduledNotification, scheduleHealthReminder } from "@/src/lib/notifications";
import {
  formatFrenchInputDate,
  localDateKey,
  parseFrenchDate,
  recurrenceDetail,
  REMINDER_FREQUENCY_LABELS,
  REMINDER_TYPE_LABELS,
  reminderDateTime,
} from "@/src/lib/reminders";
import { useAuth } from "@/src/state/auth-context";
import { usePatientData } from "@/src/state/patient-data-context";
import { useNotifications } from "@/src/state/use-notifications";
import { colors } from "@/src/theme/colors";
import type { DailyReminder, ReminderFrequency, ReminderType } from "@/src/types/patient";
import { tReminders as t } from "@/src/i18n/texts/reminders";
import { FLIP } from "@/src/i18n/core";

const TYPES: {
  value: ReminderType;
  icon: "calendar-outline" | "medical-outline" | "scan-outline" | "flask-outline" | "notifications-outline";
}[] = [
  { value: "medication", icon: "medical-outline" },
  { value: "appointment", icon: "calendar-outline" },
  { value: "ultrasound", icon: "scan-outline" },
  { value: "lab", icon: "flask-outline" },
  { value: "custom", icon: "notifications-outline" },
];
const FREQUENCIES: ReminderFrequency[] = ["once", "daily", "weekly", "monthly"];

export default function RemindersScreen() {
  const { fontScale } = useWindowDimensions();
  const auth = useAuth();
  const { data, addReminder, updateReminder, deleteReminder } = usePatientData();
  const notifications = useNotifications();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const [type, setType] = useState<ReminderType>("medication");
  const [frequency, setFrequency] = useState<ReminderFrequency>("daily");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [time, setTime] = useState("09:00");
  const [date, setDate] = useState(formatFrenchInputDate(tomorrow));
  const [saving, setSaving] = useState(false);

  if (!auth.hydrated) return <LoadingView />;
  if (!auth.user) return <Redirect href="/auth" />;

  async function saveReminder() {
    const parsedDate = parseFrenchDate(date);
    if (!title.trim()) return Alert.alert(t("missingTitle"), t("missingTitleText"));
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return Alert.alert(t("wrongTime"), t("wrongTimeText"));
    if (!parsedDate) return Alert.alert(t("wrongDate"), t("wrongDateText"));
    const startDate = localDateKey(parsedDate);
    const draft: DailyReminder = {
      id: "draft",
      title: title.trim(),
      notes: notes.trim() || undefined,
      time,
      type,
      frequency,
      startDate,
      enabled: true,
    };
    if (frequency === "once" && reminderDateTime(draft).getTime() <= Date.now())
      return Alert.alert(t("pastDate"), t("pastDateText"));

    setSaving(true);
    try {
      const { id: _draftId, ...reminderInput } = draft;
      const id = addReminder(reminderInput);
      const reminder = { ...draft, id };
      const notificationsGranted = await notifications.enable();
      if (notificationsGranted) {
        const notificationId = await scheduleHealthReminder(reminder, notifications.showDetails);
        if (notificationId) updateReminder(id, { notificationId });
      }
      setTitle("");
      setNotes("");
      Alert.alert(t("added"), Platform.OS === "web" ? t("addedWeb") : t("addedPhone"));
    } finally {
      setSaving(false);
    }
  }

  async function toggleEnabled(reminder: DailyReminder, enabled: boolean) {
    if (!enabled) {
      await cancelScheduledNotification(reminder.notificationId);
      updateReminder(reminder.id, { enabled: false, notificationId: undefined });
      return;
    }
    const granted = await notifications.enable();
    const updated = { ...reminder, enabled: true };
    const notificationId = granted ? await scheduleHealthReminder(updated, notifications.showDetails) : null;
    updateReminder(reminder.id, { enabled: true, notificationId: notificationId ?? undefined });
  }

  function confirmDelete(reminder: DailyReminder) {
    Alert.alert(t("deleteQuestion"), reminder.title, [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("delete"),
        style: "destructive",
        onPress: () =>
          void cancelScheduledNotification(reminder.notificationId).then(() => deleteReminder(reminder.id)),
      },
    ]);
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("back")}
            onPress={() => router.back()}
            style={styles.back}
          >
            <Ionicons name="arrow-back" style={FLIP} size={20} color={colors.teal} />
          </Pressable>
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <Text style={styles.title}>
            {t("titleStart")}
            <Text style={styles.accent}>{t("titleAccent")}</Text>
          </Text>
          <Text style={styles.intro}>{t("intro")}</Text>

          <Text style={styles.sectionLabel}>{t("newReminder")}</Text>
          <Card>
            <Text style={styles.fieldLabel}>{t("type")}</Text>
            <View style={styles.typeGrid}>
              {TYPES.map((item) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: Boolean(type === item.value) }}
                  key={item.value}
                  onPress={() => setType(item.value)}
                  style={[
                    styles.typeButton,
                    fontScale > 1.15 && styles.typeButtonWide,
                    type === item.value && styles.typeButtonActive,
                  ]}
                >
                  <Ionicons name={item.icon} size={19} color={type === item.value ? colors.paper : colors.roseDeep} />
                  <Text style={[styles.typeText, type === item.value && styles.typeTextActive]}>
                    {REMINDER_TYPE_LABELS[item.value]}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.fieldLabel}>{t("label")}</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={
                type === "medication"
                  ? t("exampleMedication")
                  : type === "lab"
                    ? t("exampleLab")
                    : t("example", { type: REMINDER_TYPE_LABELS[type] })
              }
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>{type === "medication" ? t("doseLabel") : t("noteLabel")}</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder={type === "medication" ? t("dosePlaceholder") : t("notePlaceholder")}
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>{t("frequency")}</Text>
            <View style={styles.frequencyGrid}>
              {FREQUENCIES.map((item) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: Boolean(frequency === item) }}
                  key={item}
                  onPress={() => setFrequency(item)}
                  style={[styles.frequencyButton, frequency === item && styles.frequencyActive]}
                >
                  <Text style={[styles.frequencyText, frequency === item && styles.frequencyTextActive]}>
                    {REMINDER_FREQUENCY_LABELS[item]}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.dateRow}>
              <View style={styles.dateField}>
                <Text style={styles.fieldLabel}>{t("startDate")}</Text>
                <TextInput
                  value={date}
                  onChangeText={setDate}
                  keyboardType="numbers-and-punctuation"
                  placeholder={t("datePlaceholder")}
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
              </View>
              <View style={styles.timeField}>
                <Text style={styles.fieldLabel}>{t("time")}</Text>
                <TextInput
                  value={time}
                  onChangeText={setTime}
                  keyboardType="numbers-and-punctuation"
                  placeholder="09:00"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
              </View>
            </View>
            <Text style={styles.scheduleHint}>
              {frequency === "weekly"
                ? t("weeklyHint")
                : frequency === "monthly"
                  ? t("monthlyHint")
                  : t("localTimeHint")}
            </Text>
            <ActionButton
              label={saving ? t("scheduling") : t("add")}
              icon="notifications-outline"
              onPress={() => {
                if (!saving) void saveReminder();
              }}
            />
          </Card>

          <Text style={styles.sectionLabel}>{t("scheduled")}</Text>
          {data.reminders.length ? (
            data.reminders.map((reminder) => (
              <Card key={reminder.id} style={[styles.reminderCard, !reminder.enabled && styles.reminderPaused]}>
                <View style={styles.reminderIcon}>
                  <Ionicons
                    name={TYPES.find((item) => item.value === reminder.type)?.icon ?? "notifications-outline"}
                    size={21}
                    color={colors.roseDeep}
                  />
                </View>
                <View style={styles.reminderCopy}>
                  <Text style={styles.reminderType}>{REMINDER_TYPE_LABELS[reminder.type]}</Text>
                  <Text style={styles.reminderTitle}>{reminder.title}</Text>
                  {reminder.notes ? <Text style={styles.reminderNotes}>{reminder.notes}</Text> : null}
                  <Text style={styles.reminderMeta}>
                    {reminder.time} · {recurrenceDetail(reminder)}
                  </Text>
                </View>
                <View style={styles.reminderActions}>
                  <Switch
                    value={reminder.enabled}
                    onValueChange={(value) => void toggleEnabled(reminder, value)}
                    trackColor={{ false: colors.border, true: colors.tealSoft }}
                    thumbColor={reminder.enabled ? colors.teal : colors.muted}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("deleteLabel", { title: reminder.title })}
                    onPress={() => confirmDelete(reminder)}
                    style={styles.delete}
                  >
                    <Ionicons name="trash-outline" size={17} color={colors.danger} />
                  </Pressable>
                </View>
              </Card>
            ))
          ) : (
            <Card>
              <Text style={styles.empty}>{t("empty")}</Text>
            </Card>
          )}

          <View style={styles.safety}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.teal} />
            <Text style={styles.safetyText}>{t("safety")}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 42 },
  back: {
    width: 44,
    height: 44,
    marginBottom: 22,
    borderRadius: 14,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { marginTop: 8, color: colors.ink, fontSize: 29, lineHeight: 35, fontWeight: "900" },
  accent: { color: colors.roseDeep },
  intro: { marginTop: 10, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  sectionLabel: {
    marginTop: 24,
    marginBottom: 9,
    color: colors.muted,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1,
  },
  fieldLabel: {
    marginTop: 13,
    marginBottom: 7,
    color: colors.muted,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  typeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  typeButton: {
    minHeight: 57,
    width: "31%",
    flexGrow: 1,
    padding: 8,
    borderRadius: 14,
    backgroundColor: colors.roseSoft,
    borderWidth: 1,
    borderColor: colors.blush,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  // Large characters: two columns instead of three, or the words touch the edges.
  typeButtonWide: { width: "47%" },
  typeButtonActive: { backgroundColor: colors.roseDeep, borderColor: colors.roseDeep },
  typeText: { color: colors.inkSoft, fontSize: 13, fontWeight: "800", textAlign: "center" },
  typeTextActive: { color: colors.paper },
  input: {
    minHeight: 46,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    paddingHorizontal: 12,
    color: colors.ink,
    fontSize: 16,
  },
  frequencyGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  frequencyButton: {
    width: "47%",
    flexGrow: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  frequencyActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  frequencyText: { color: colors.inkSoft, fontSize: 13, fontWeight: "800" },
  frequencyTextActive: { color: colors.paper },
  dateRow: { flexDirection: "row", gap: 9 },
  dateField: { flex: 1.45 },
  timeField: { flex: 0.8 },
  scheduleHint: { marginTop: 8, marginBottom: 14, color: colors.muted, fontSize: 13, lineHeight: 18 },
  reminderCard: { marginBottom: 9, flexDirection: "row", alignItems: "center", padding: 13, shadowOpacity: 0.035 },
  reminderPaused: { opacity: 0.58 },
  reminderIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: colors.roseSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  reminderCopy: { flex: 1, marginHorizontal: 10 },
  reminderType: {
    color: colors.roseDeep,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  reminderTitle: { marginTop: 3, color: colors.ink, fontSize: 14, fontWeight: "900" },
  reminderNotes: { marginTop: 2, color: colors.inkSoft, fontSize: 13 },
  reminderMeta: { marginTop: 4, color: colors.muted, fontSize: 13 },
  reminderActions: { alignItems: "center", gap: 4 },
  delete: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  empty: { color: colors.muted, fontSize: 13, textAlign: "center" },
  safety: {
    marginTop: 16,
    padding: 14,
    borderRadius: 17,
    backgroundColor: colors.tealMist,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
  },
  safetyText: { flex: 1, color: colors.inkSoft, fontSize: 13, lineHeight: 18 },
});
