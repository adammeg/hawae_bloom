import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PrimaryButton } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, Eyebrow, Page } from "@/components/ui";
import {
  appointmentTiming,
  parseAppointmentDate,
  pastAppointments,
  upcomingAppointments,
  useNow,
} from "@/src/lib/appointments";
import { cancelScheduledNotification, scheduleAppointmentReminder } from "@/src/lib/notifications";
import { usePatientData } from "@/src/state/patient-data-context";
import { useNotifications } from "@/src/state/use-notifications";
import type { Appointment } from "@/src/types/patient";
import { colors } from "@/src/theme/colors";
import { DATE_LOCALE } from "@/src/i18n/core";
import { tJourneys } from "@/src/i18n/texts/journeys";
import { tAppointments as t } from "@/src/i18n/texts/appointments";

function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat(DATE_LOCALE, {
    weekday: "short",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function AppointmentsScreen() {
  const { data, addAppointment, updateAppointment, cancelAppointment } = usePatientData();
  const notifications = useNotifications();
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState("");
  const [place, setPlace] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const now = useNow();
  const upcoming = upcomingAppointments(data.appointments, now);
  const history = pastAppointments(data.appointments, now);

  function save() {
    setSaved("");
    if (!who.trim()) return setError(t("errorWho"));
    const parsed = parseAppointmentDate(date, time, new Date());
    if ("error" in parsed) return setError(t(parsed.error));
    setError("");
    const created = addAppointment({
      doctorName: who.trim(),
      specialty: "",
      clinic: place.trim(),
      startsAt: parsed.startsAt,
    });
    setSaved(t("added"));
    // Asks for permission the first time: without it the appointment is noted, without a reminder.
    void notifications
      .enable()
      .then((allowed) => (allowed ? scheduleAppointmentReminder(created, notifications.showDetails) : null))
      .then((notificationId) => {
        if (!notificationId) return;
        updateAppointment(created.id, { notificationId });
        setSaved(t("addedReminder"));
      })
      .catch(() => undefined);
    setWho("");
    setPlace("");
    setDate("");
    setTime("");
    setOpen(false);
  }

  function confirmCancellation(appointment: Appointment) {
    Alert.alert(t("cancelQuestion"), t("cancelText"), [
      { text: t("keep"), style: "cancel" },
      {
        text: t("cancelAppointment"),
        style: "destructive",
        onPress: () =>
          void cancelScheduledNotification(appointment.notificationId).finally(() => cancelAppointment(appointment.id)),
      },
    ]);
  }

  const fields = [
    { key: "who", value: who, onChange: setWho, placeholder: t("whoEx"), numeric: false },
    { key: "place", value: place, onChange: setPlace, placeholder: "", numeric: false },
    { key: "date", value: date, onChange: setDate, placeholder: tJourneys("datePlaceholder"), numeric: true },
    { key: "time", value: time, onChange: setTime, placeholder: "09:30", numeric: true },
  ] as const;

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headingRow}>
            <View>
              <Eyebrow>{t("eyebrow")}</Eyebrow>
              <Text style={styles.title}>
                {t("titleStart")}
                <Text style={styles.accent}>{t("titleAccent")}</Text>
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={open ? t("closeForm") : t("addAppointment")}
              onPress={() => setOpen((value) => !value)}
              style={styles.addButton}
            >
              <Ionicons name={open ? "close" : "add"} size={23} color={colors.paper} />
            </Pressable>
          </View>

          <Text style={styles.note}>{t("note")}</Text>
          {saved ? (
            <Text accessibilityLiveRegion="polite" style={styles.saved}>
              {saved}
            </Text>
          ) : null}

          {open ? (
            <Card style={styles.form}>
              {fields.map((field) => (
                <View key={field.key}>
                  <Text style={styles.fieldLabel}>{t(field.key)}</Text>
                  <TextInput
                    accessibilityLabel={t(field.key)}
                    value={field.value}
                    onChangeText={field.onChange}
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.muted}
                    keyboardType={field.numeric ? "numbers-and-punctuation" : "default"}
                    maxLength={field.numeric ? 10 : 120}
                    style={styles.input}
                  />
                </View>
              ))}
              {error ? (
                <Text accessibilityRole="alert" style={styles.error}>
                  {error}
                </Text>
              ) : null}
              <PrimaryButton label={t("save")} onPress={save} />
            </Card>
          ) : null}

          <Text style={styles.sectionLabel}>{t("upcoming")}</Text>
          <View style={styles.list}>
            {upcoming.length ? (
              upcoming.map((appointment) => (
                <Card key={appointment.id} style={styles.appointmentCard}>
                  <View style={styles.dateBadge}>
                    <Text style={styles.dateDay}>{new Date(appointment.startsAt).getDate()}</Text>
                    <Text style={styles.dateMonth}>
                      {new Intl.DateTimeFormat(DATE_LOCALE, { month: "short" })
                        .format(new Date(appointment.startsAt))
                        .toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.appointmentCopy}>
                    <Text style={styles.doctor}>{appointment.doctorName}</Text>
                    <Text style={styles.meta}>
                      {[formatDate(appointment.startsAt), appointment.clinic].filter(Boolean).join(" · ")}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("cancelWith", { doctor: appointment.doctorName })}
                    onPress={() => confirmCancellation(appointment)}
                    style={styles.cancel}
                  >
                    <Ionicons name="close" size={18} color={colors.danger} />
                  </Pressable>
                </Card>
              ))
            ) : (
              <Text style={styles.empty}>{t("empty")}</Text>
            )}
          </View>

          {history.length ? (
            <>
              <Text style={styles.sectionLabel}>{t("history")}</Text>
              {history.map((appointment) => {
                const cancelled = appointmentTiming(appointment, now) === "cancelled";
                return (
                  <Card key={appointment.id} style={styles.historyCard}>
                    <Ionicons
                      name={cancelled ? "close-circle-outline" : "time-outline"}
                      size={21}
                      color={colors.muted}
                    />
                    <View style={styles.historyCopy}>
                      <Text style={styles.historyDoctor}>{appointment.doctorName}</Text>
                      <Text style={styles.historyMeta}>
                        {cancelled ? t("cancelled") : t("past")} · {formatDate(appointment.startsAt)}
                      </Text>
                    </View>
                  </Card>
                );
              })}
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 36 },
  headingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  title: { marginTop: 7, color: colors.ink, fontSize: 29, lineHeight: 35, fontWeight: "900", letterSpacing: -0.8 },
  accent: { color: colors.roseDeep },
  addButton: {
    width: 47,
    height: 47,
    borderRadius: 16,
    backgroundColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  note: { marginTop: 14, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  saved: { marginTop: 12, color: colors.teal, fontSize: 14, fontWeight: "900" },
  form: { marginTop: 16 },
  fieldLabel: { marginTop: 10, marginBottom: 6, color: colors.ink, fontSize: 13, fontWeight: "900" },
  input: {
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    paddingHorizontal: 12,
    color: colors.ink,
    fontSize: 15,
  },
  error: { marginTop: 10, color: colors.danger, fontSize: 14, fontWeight: "800" },
  sectionLabel: {
    marginTop: 24,
    marginBottom: 9,
    color: colors.muted,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1,
  },
  list: { gap: 10 },
  appointmentCard: { flexDirection: "row", alignItems: "center", padding: 13 },
  dateBadge: {
    width: 49,
    height: 55,
    borderRadius: 15,
    backgroundColor: colors.roseSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  dateDay: { color: colors.roseDeep, fontSize: 20, fontWeight: "900" },
  dateMonth: { color: colors.roseDeep, fontSize: 12, fontWeight: "900" },
  appointmentCopy: { flex: 1, marginStart: 11 },
  doctor: { color: colors.ink, fontSize: 13, fontWeight: "900" },
  meta: { marginTop: 4, color: colors.muted, fontSize: 13, lineHeight: 18 },
  cancel: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: { paddingVertical: 18, textAlign: "center", color: colors.muted, fontSize: 14 },
  historyCard: { marginBottom: 9, flexDirection: "row", alignItems: "center", shadowOpacity: 0.03 },
  historyCopy: { marginStart: 10 },
  historyDoctor: { color: colors.ink, fontSize: 14, fontWeight: "800" },
  historyMeta: { marginTop: 3, color: colors.muted, fontSize: 13 },
});
