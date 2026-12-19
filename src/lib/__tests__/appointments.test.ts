import { appointmentTiming, pastAppointments, upcomingAppointments } from "@/src/lib/appointments";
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
