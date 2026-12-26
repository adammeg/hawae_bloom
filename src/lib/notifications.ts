import { Platform } from "react-native";
import { REMINDER_TYPE_LABELS, reminderDateTime } from "@/src/lib/reminders";
import type { Appointment, DailyReminder } from "@/src/types/patient";
import { tReminders as t } from "@/src/i18n/texts/reminders";

let handlerConfigured = false;

async function nativeNotifications() {
  // Loaded on first use, never on the web.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Notifications = require("expo-notifications") as typeof import("expo-notifications");
  if (!handlerConfigured) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    handlerConfigured = true;
  }
  return Notifications;
}

export async function enableLocalNotifications(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const Notifications = await nativeNotifications();
  const current = await Notifications.getPermissionsAsync();
  const status = current.granted ? current.status : (await Notifications.requestPermissionsAsync()).status;
  if (status !== "granted") return false;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("hawaemd-reminders", {
      name: t("channel"),
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  return true;
}

/**
 * Lock-screen privacy: by default a notification only says that a HawaeMD
 * reminder is due. Medication names, doses, doctors and clinics (a fertility
 * centre reveals a PMA journey) are only shown if the patient opted in.
 */
export function appointmentNotificationContent(
  appointment: Appointment,
  showDetails: boolean,
): { title: string; body: string } {
  return showDetails
    ? {
        title: t("appointmentTomorrow"),
        body: [appointment.doctorName, appointment.clinic].filter(Boolean).join(" · "),
      }
    : { title: "HawaeMD", body: t("appointmentHidden") };
}

export function healthReminderNotificationContent(
  reminder: DailyReminder,
  showDetails: boolean,
): { title: string; body: string } {
  if (!showDetails) return { title: "HawaeMD", body: t("reminderHidden") };
  return {
    title: `${REMINDER_TYPE_LABELS[reminder.type]} · HawaeMD`,
    body: reminder.notes ? `${reminder.title} · ${reminder.notes}` : reminder.title,
  };
}

/** Schedules the reminder sent 24 h before an appointment. Returns the notification id, or null if nothing was scheduled. */
export async function scheduleAppointmentReminder(
  appointment: Appointment,
  showDetails: boolean,
): Promise<string | null> {
  if (Platform.OS === "web") return null;
  const Notifications = await nativeNotifications();
  const reminderDate = new Date(appointment.startsAt);
  reminderDate.setHours(reminderDate.getHours() - 24);
  if (reminderDate.getTime() <= Date.now()) return null;

  return Notifications.scheduleNotificationAsync({
    // Always the same identifier: scheduling again replaces the notification instead of adding a second one.
    identifier: `appointment-${appointment.id}`,
    content: { ...appointmentNotificationContent(appointment, showDetails), data: { appointmentId: appointment.id } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
      channelId: Platform.OS === "android" ? "hawaemd-reminders" : undefined,
    },
  });
}

export async function scheduleHealthReminder(reminder: DailyReminder, showDetails: boolean): Promise<string | null> {
  if (Platform.OS === "web" || !reminder.enabled) return null;
  const Notifications = await nativeNotifications();
  const date = reminderDateTime(reminder);
  const [hour, minute] = reminder.time.split(":").map(Number);
  const channelId = Platform.OS === "android" ? "hawaemd-reminders" : undefined;
  let trigger: Parameters<typeof Notifications.scheduleNotificationAsync>[0]["trigger"];

  if (reminder.frequency === "once") {
    if (date.getTime() <= Date.now()) return null;
    trigger = { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId };
  } else if (reminder.frequency === "daily") {
    trigger = { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId };
  } else if (reminder.frequency === "weekly") {
    trigger = {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: date.getDay() + 1,
      hour,
      minute,
      channelId,
    };
  } else {
    trigger = {
      type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
      day: date.getDate(),
      hour,
      minute,
      channelId,
    };
  }

  return Notifications.scheduleNotificationAsync({
    identifier: `reminder-${reminder.id}`,
    content: {
      ...healthReminderNotificationContent(reminder, showDetails),
      data: { reminderId: reminder.id, reminderType: reminder.type },
    },
    trigger,
  });
}

/**
 * Cancels every scheduled notification and schedules them again (after the
 * notifications are enabled, or the lock-screen detail setting changes).
 * Returns the new notification ids so the caller can store them.
 */
export async function rescheduleAllNotifications(
  appointments: Appointment[],
  reminders: DailyReminder[],
  showDetails: boolean,
  now = new Date(),
): Promise<{ appointments: Record<string, string>; reminders: Record<string, string> }> {
  const ids = { appointments: {} as Record<string, string>, reminders: {} as Record<string, string> };
  if (Platform.OS === "web") return ids;
  await clearScheduledNotifications();
  for (const appointment of appointments) {
    if (appointment.status !== "upcoming" || new Date(appointment.startsAt) <= now) continue;
    const id = await scheduleAppointmentReminder(appointment, showDetails);
    if (id) ids.appointments[appointment.id] = id;
  }
  for (const reminder of reminders) {
    const id = await scheduleHealthReminder(reminder, showDetails);
    if (id) ids.reminders[reminder.id] = id;
  }
  return ids;
}

export async function cancelScheduledNotification(notificationId?: string): Promise<void> {
  if (Platform.OS === "web" || !notificationId) return;
  const Notifications = await nativeNotifications();
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function clearScheduledNotifications(): Promise<void> {
  if (Platform.OS === "web") return;
  const Notifications = await nativeNotifications();
  await Notifications.cancelAllScheduledNotificationsAsync();
}
