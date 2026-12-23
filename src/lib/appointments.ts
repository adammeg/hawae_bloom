import { useEffect, useState } from "react";
import { parseFrenchDate } from "@/src/lib/reminders";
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

/** The date and time she typed (dd/mm/yyyy, hh:mm), in the future. */
export function parseAppointmentDate(
  dateText: string,
  timeText: string,
  now: Date,
): { startsAt: string } | { error: "errorDate" | "errorTime" | "errorPast" } {
  const date = parseFrenchDate(dateText);
  if (!date) return { error: "errorDate" };
  const time = /^([01]?\d|2[0-3])[:hH]([0-5]\d)$/.exec(timeText.trim());
  if (!time) return { error: "errorTime" };
  date.setHours(Number(time[1]), Number(time[2]), 0, 0);
  if (date.getTime() <= now.getTime()) return { error: "errorPast" };
  return { startsAt: date.toISOString() };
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
