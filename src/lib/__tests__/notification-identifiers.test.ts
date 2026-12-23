import { Platform } from "react-native";
import { scheduleAppointmentReminder, scheduleHealthReminder } from "@/src/lib/notifications";
import type { DailyReminder } from "@/src/types/patient";

/** The phone's own behaviour: one notification per identifier. */
const mockScheduled = new Map<string, unknown>();
jest.mock("expo-notifications", () => ({
  SchedulableTriggerInputTypes: { DATE: "date", DAILY: "daily", WEEKLY: "weekly", MONTHLY: "monthly" },
  setNotificationHandler: () => undefined,
  scheduleNotificationAsync: async (request: { identifier?: string }) => {
    const id = request.identifier ?? `random-${mockScheduled.size}`;
    mockScheduled.set(id, request);
    return id;
  },
}));

beforeEach(() => {
  mockScheduled.clear();
  jest.replaceProperty(Platform, "OS", "android");
});

const pill: DailyReminder = {
  id: "p1",
  title: "Pilule",
  time: "21:00",
  type: "medication",
  frequency: "daily",
  startDate: "2026-12-23",
  enabled: true,
};

it("replaces the notification when the time of a reminder changes", async () => {
  await scheduleHealthReminder(pill, false);
  await scheduleHealthReminder({ ...pill, time: "22:30" }, false);
  expect([...mockScheduled.values()]).toEqual([
    expect.objectContaining({ trigger: expect.objectContaining({ hour: 22, minute: 30 }) }),
  ]);
});

it("keeps one notification per appointment", async () => {
  const appointment = {
    id: "a1",
    doctorName: "Dr Test",
    specialty: "",
    clinic: "",
    startsAt: new Date(Date.now() + 5 * 86_400_000).toISOString(),
    status: "upcoming" as const,
  };
  await scheduleAppointmentReminder(appointment, true);
  await scheduleAppointmentReminder(appointment, false);
  expect(mockScheduled.size).toBe(1);
});
