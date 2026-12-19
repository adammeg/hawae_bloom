import { useEffect, useState } from "react";
import type { Appointment } from "@/src/types/patient";

export type AppointmentTiming = "upcoming" | "past" | "cancelled";

/**
 * Where an appointment stands right now. An "upcoming" appointment whose time
 * has passed is shown as past (we do not know whether it took place, so it is
 * never labelled "completed" automatically).
 */
export function appointmentTiming(appointment: Appointment, now: Date): AppointmentTiming {
  if (appointment.status === "cancelled") return "cancelled";
  if (appointment.status === "completed") return "past";
  return new Date(appointment.startsAt).getTime() > now.getTime() ? "upcoming" : "past";
}

export function upcomingAppointments(appointments: Appointment[], now: Date): Appointment[] {
  return appointments
    .filter((item) => appointmentTiming(item, now) === "upcoming")
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export function pastAppointments(appointments: Appointment[], now: Date): Appointment[] {
  return appointments
    .filter((item) => appointmentTiming(item, now) !== "upcoming")
    .sort((a, b) => b.startsAt.localeCompare(a.startsAt));
}

/** Current time, refreshed every minute, so screens never read the clock during render. */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}
