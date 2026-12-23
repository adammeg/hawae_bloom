import {
  appointmentTiming,
  parseAppointmentDate,
  pastAppointments,
  upcomingAppointments,
} from "@/src/lib/appointments";
import type { Appointment } from "@/src/types/patient";

const now = new Date("2026-05-10T10:00:00.000Z");
const appointment = (id: string, startsAt: string, status: Appointment["status"] = "upcoming"): Appointment => ({
  id,
  doctorName: "Dr Test",
  specialty: "Gynécologie",
  clinic: "Cabinet",
  startsAt,
  status,
});

describe("appointmentTiming", () => {
  it("treats an upcoming appointment whose time has passed as past", () => {
    expect(appointmentTiming(appointment("a", "2026-05-10T09:59:00.000Z"), now)).toBe("past");
    expect(appointmentTiming(appointment("b", "2026-05-10T10:01:00.000Z"), now)).toBe("upcoming");
  });

  it("keeps cancelled and completed appointments out of the upcoming list", () => {
    expect(appointmentTiming(appointment("c", "2026-06-01T10:00:00.000Z", "cancelled"), now)).toBe("cancelled");
    expect(appointmentTiming(appointment("d", "2026-06-01T10:00:00.000Z", "completed"), now)).toBe("past");
  });
});

describe("appointment lists", () => {
  const list = [
    appointment("later", "2026-06-02T10:00:00.000Z"),
    appointment("old", "2026-04-01T10:00:00.000Z"),
    appointment("soon", "2026-05-11T10:00:00.000Z"),
    appointment("cancelled", "2026-05-20T10:00:00.000Z", "cancelled"),
  ];

  it("sorts upcoming appointments soonest first", () => {
    expect(upcomingAppointments(list, now).map((item) => item.id)).toEqual(["soon", "later"]);
  });

  it("lists past and cancelled appointments most recent first", () => {
    expect(pastAppointments(list, now).map((item) => item.id)).toEqual(["cancelled", "old"]);
  });
});

describe("parseAppointmentDate", () => {
  const today = new Date(2026, 4, 10, 10, 0);
  it("reads the date and time she typed", () => {
    const result = parseAppointmentDate("12/05/2026", " 9h30 ", today);
    expect(result).toEqual({ startsAt: new Date(2026, 4, 12, 9, 30).toISOString() });
  });
  it("explains what is wrong", () => {
    expect(parseAppointmentDate("31/02/2027", "09:30", today)).toEqual({ error: "errorDate" });
    expect(parseAppointmentDate("12/05/2026", "25:00", today)).toEqual({ error: "errorTime" });
    expect(parseAppointmentDate("10/05/2026", "09:59", today)).toEqual({ error: "errorPast" });
  });
});
