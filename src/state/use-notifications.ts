import { useCallback } from "react";
import {
  clearScheduledNotifications,
  enableLocalNotifications,
  rescheduleAllNotifications,
} from "@/src/lib/notifications";
import { usePatientData } from "@/src/state/patient-data-context";

/**
 * Single place that turns local notifications on and off and keeps the stored
 * notification ids in sync with what is actually scheduled on the phone.
 */
export function useNotifications() {
  const {
    data,
    setNotificationsEnabled,
    setNotificationDetails,
    clearNotificationIds,
    updateAppointment,
    updateReminder,
  } = usePatientData();

  const reschedule = useCallback(
    async (showDetails: boolean) => {
      const ids = await rescheduleAllNotifications(data.appointments, data.reminders, showDetails);
      clearNotificationIds();
      Object.entries(ids.appointments).forEach(([id, notificationId]) => updateAppointment(id, { notificationId }));
      Object.entries(ids.reminders).forEach(([id, notificationId]) => updateReminder(id, { notificationId }));
    },
    [data.appointments, data.reminders, clearNotificationIds, updateAppointment, updateReminder],
  );

  /** Asks for permission if needed. Returns false when notifications are not allowed. */
  const enable = useCallback(async (): Promise<boolean> => {
    if (data.notificationsEnabled) return true;
    const granted = await enableLocalNotifications();
    if (!granted) return false;
    setNotificationsEnabled(true);
    await reschedule(data.notificationDetails);
    return true;
  }, [data.notificationsEnabled, data.notificationDetails, reschedule, setNotificationsEnabled]);

  const disable = useCallback(async () => {
    await clearScheduledNotifications();
    clearNotificationIds();
    setNotificationsEnabled(false);
  }, [clearNotificationIds, setNotificationsEnabled]);

  const setShowDetails = useCallback(
    async (showDetails: boolean) => {
      setNotificationDetails(showDetails);
      if (data.notificationsEnabled) await reschedule(showDetails);
    },
    [data.notificationsEnabled, reschedule, setNotificationDetails],
  );

  return {
    enabled: data.notificationsEnabled,
    showDetails: data.notificationDetails,
    enable,
    disable,
    setShowDetails,
  };
}
