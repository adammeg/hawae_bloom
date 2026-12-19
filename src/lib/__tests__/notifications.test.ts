import { appointmentNotificationContent, healthReminderNotificationContent } from "@/src/lib/notifications";
import type { Appointment, DailyReminder } from "@/src/types/patient";

jest.mock("expo-notifications", () => ({}));

const appointment: Appointment = {
  id: "a",
  doctorName: "Dr Inès Trabelsi",
  specialty: "Fertilité",
  clinic: "Centre Fertilité HawaeMD",
  startsAt: "2026-05-10T10:00:00.000Z",
  status: "upcoming",
};
const reminder: DailyReminder = {
  id: "r",
  title: "Gonal-f",
  notes: "150 UI le soir",
  time: "20:00",
  type: "medication",
  frequency: "daily",
  startDate: "2026-05-01",
  enabled: true,
};

describe("lock-screen privacy", () => {
  it("hides health details by default", () => {
    const texts = [
      appointmentNotificationContent(appointment, false),
      healthReminderNotificationContent(reminder, false),
    ]
      .flatMap((content) => [content.title, content.body])
      .join(" ");
    for (const secret of ["Trabelsi", "Fertilité", "Gonal", "150 UI", "Médicament"])
      expect(texts).not.toContain(secret);
  });

  it("shows details only when the patient opted in", () => {
    expect(appointmentNotificationContent(appointment, true).body).toContain("Dr Inès Trabelsi");
    expect(healthReminderNotificationContent(reminder, true).body).toBe("Gonal-f · 150 UI le soir");
  });
});
