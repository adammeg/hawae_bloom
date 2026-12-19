import { randomUUID } from "expo-crypto";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getHealthValue, removeHealthValue, setHealthValue } from "@/src/lib/health-store";
import { defaultPatientData, parsePatientData, serializePatientData } from "@/src/lib/persisted-state";
import { localDateKey } from "@/src/lib/reminders";
import { clearWriteFailure, reportWriteFailure } from "@/src/lib/storage-status";
import type {
  Appointment,
  ChatMessage,
  DailyReminder,
  Measurement,
  PatientAttachment,
  PatientData,
  SharingConsent,
  SymptomEntry,
} from "@/src/types/patient";

const STORAGE_KEY = "hawae-patient-data-v1";

type PatientDataContextValue = {
  data: PatientData;
  hydrated: boolean;
  loadFailed: boolean;
  retryLoad: () => void;
  addAppointment: (appointment: Omit<Appointment, "id" | "status">) => Appointment;
  updateAppointment: (id: string, patch: Partial<Omit<Appointment, "id">>) => void;
  cancelAppointment: (id: string) => void;
  toggleReminder: (id: string) => void;
  addReminder: (reminder: Omit<DailyReminder, "id">) => string;
  updateReminder: (id: string, patch: Partial<DailyReminder>) => void;
  deleteReminder: (id: string) => void;
  addSymptom: (entry: Omit<SymptomEntry, "id" | "createdAt">) => void;
  addMeasurement: (entry: Omit<Measurement, "id" | "measuredAt">) => void;
  sendMessage: (body: string) => void;
  addAttachment: (attachment: Omit<PatientAttachment, "id" | "addedAt">) => void;
  updateConsent: (patch: Partial<Omit<SharingConsent, "updatedAt">>) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setNotificationDetails: (enabled: boolean) => void;
  /** Forgets every stored notification id (after all notifications were cancelled). */
  clearNotificationIds: () => void;
  resetPatientData: () => Promise<void>;
};

const PatientDataContext = createContext<PatientDataContextValue | null>(null);

const newId = (prefix: string) => `${prefix}-${randomUUID()}`;

export function PatientDataProvider({ children }: { children: ReactNode }) {
  // Never pre-fill health data: anything shown would be read as the patient's own.
  const [data, setData] = useState(defaultPatientData);
  const [hydrated, setHydrated] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getHealthValue(STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        // parsePatientData validates and migrates; it throws on invalid data.
        if (raw) setData(parsePatientData(raw));
        // Only mark as hydrated after a successful read: persisting after a
        // failed read would overwrite the patient's data with empty defaults.
        setHydrated(true);
      })
      .catch((error: unknown) => {
        if (__DEV__) console.warn("[storage] patient data read failed", error);
        if (active) setLoadFailed(true);
      });
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  useEffect(() => {
    if (!hydrated) return;
    setHealthValue(STORAGE_KEY, serializePatientData(data)).then(clearWriteFailure, reportWriteFailure);
  }, [data, hydrated]);

  const retryLoad = useCallback(() => {
    setLoadFailed(false);
    setLoadAttempt((value) => value + 1);
  }, []);

  const addAppointment = useCallback((appointment: Omit<Appointment, "id" | "status">) => {
    const created: Appointment = { ...appointment, id: newId("appointment"), status: "upcoming" };
    setData((current) => ({ ...current, appointments: [...current.appointments, created] }));
    return created;
  }, []);

  const updateAppointment = useCallback((id: string, patch: Partial<Omit<Appointment, "id">>) => {
    setData((current) => ({
      ...current,
      appointments: current.appointments.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);

  const cancelAppointment = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      appointments: current.appointments.map((item) =>
        item.id === id ? { ...item, status: "cancelled", notificationId: undefined } : item,
      ),
    }));
  }, []);

  const toggleReminder = useCallback((id: string) => {
    const today = localDateKey();
    setData((current) => ({
      ...current,
      reminders: current.reminders.map((item) =>
        item.id === id ? { ...item, lastCompletedDate: item.lastCompletedDate === today ? undefined : today } : item,
      ),
    }));
  }, []);

  const addReminder = useCallback((reminder: Omit<DailyReminder, "id">) => {
    const id = newId("reminder");
    setData((current) => ({ ...current, reminders: [{ ...reminder, id }, ...current.reminders] }));
    return id;
  }, []);

  const updateReminder = useCallback((id: string, patch: Partial<DailyReminder>) => {
    setData((current) => ({
      ...current,
      reminders: current.reminders.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setData((current) => ({ ...current, reminders: current.reminders.filter((item) => item.id !== id) }));
  }, []);

  const addSymptom = useCallback((entry: Omit<SymptomEntry, "id" | "createdAt">) => {
    setData((current) => ({
      ...current,
      symptoms: [{ ...entry, id: newId("symptom"), createdAt: new Date().toISOString() }, ...current.symptoms],
    }));
  }, []);

  const addMeasurement = useCallback((entry: Omit<Measurement, "id" | "measuredAt">) => {
    setData((current) => ({
      ...current,
      measurements: [
        ...current.measurements,
        { ...entry, id: newId("measurement"), measuredAt: new Date().toISOString() },
      ],
    }));
  }, []);

  const sendMessage = useCallback((body: string) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    const message: ChatMessage = {
      id: newId("message"),
      body: trimmed,
      sentAt: new Date().toISOString(),
      sender: "patient",
    };
    setData((current) => ({ ...current, messages: [...current.messages, message] }));
  }, []);

  const addAttachment = useCallback((attachment: Omit<PatientAttachment, "id" | "addedAt">) => {
    setData((current) => ({
      ...current,
      attachments: [
        { ...attachment, id: newId("attachment"), addedAt: new Date().toISOString() },
        ...current.attachments,
      ],
    }));
  }, []);

  const updateConsent = useCallback((patch: Partial<Omit<SharingConsent, "updatedAt">>) => {
    setData((current) => ({
      ...current,
      consent: { ...current.consent, ...patch, updatedAt: new Date().toISOString() },
    }));
  }, []);

  const setNotificationsEnabled = useCallback((notificationsEnabled: boolean) => {
    setData((current) => ({ ...current, notificationsEnabled }));
  }, []);

  const setNotificationDetails = useCallback((notificationDetails: boolean) => {
    setData((current) => ({ ...current, notificationDetails }));
  }, []);

  const clearNotificationIds = useCallback(() => {
    setData((current) => ({
      ...current,
      appointments: current.appointments.map(({ notificationId: _id, ...item }) => item),
      reminders: current.reminders.map(({ notificationId: _id, ...item }) => item),
    }));
  }, []);

  const resetPatientData = useCallback(async () => {
    await removeHealthValue(STORAGE_KEY);
    setData(defaultPatientData());
  }, []);

  const value = useMemo(
    () => ({
      data,
      hydrated,
      loadFailed,
      retryLoad,
      addAppointment,
      updateAppointment,
      cancelAppointment,
      toggleReminder,
      addReminder,
      updateReminder,
      deleteReminder,
      addSymptom,
      addMeasurement,
      sendMessage,
      addAttachment,
      updateConsent,
      setNotificationsEnabled,
      setNotificationDetails,
      clearNotificationIds,
      resetPatientData,
    }),
    [
      data,
      hydrated,
      loadFailed,
      retryLoad,
      addAppointment,
      updateAppointment,
      setNotificationDetails,
      clearNotificationIds,
      cancelAppointment,
      toggleReminder,
      addReminder,
      updateReminder,
      deleteReminder,
      addSymptom,
      addMeasurement,
      sendMessage,
      addAttachment,
      updateConsent,
      setNotificationsEnabled,
      resetPatientData,
    ],
  );

  return <PatientDataContext.Provider value={value}>{children}</PatientDataContext.Provider>;
}

export function usePatientData(): PatientDataContextValue {
  const value = useContext(PatientDataContext);
  if (!value) throw new Error("usePatientData must be used inside PatientDataProvider");
  return value;
}
