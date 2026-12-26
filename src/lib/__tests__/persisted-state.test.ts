import {
  CYCLE_SCHEMA_VERSION,
  defaultPatientData,
  parseCycleSettings,
  parsePatientData,
  PATIENT_SCHEMA_VERSION,
  serializeCycleSettings,
  serializePatientData,
} from "@/src/lib/persisted-state";

const now = "2026-03-01T08:00:00.000Z";

// Exactly what version 0.1.0 of the app stored (bare object, demo entries, legacy reminder).
const legacyPatientData = {
  appointments: [
    {
      id: "appointment-initial",
      doctorName: "Dr Sarah Benali",
      specialty: "x",
      clinic: "Cabinet HawaeMD",
      startsAt: now,
      status: "upcoming",
    },
    {
      id: "appointment-1",
      doctorName: "Dr Lina Haddad",
      specialty: "Gynécologie",
      clinic: "Centre",
      startsAt: now,
      status: "upcoming",
    },
  ],
  reminders: [{ id: "reminder-old", title: "Traitement", time: "09:00", kind: "treatment", completed: true }],
  symptoms: [{ id: "symptom-1", createdAt: now, symptom: "Nausées", severity: 4, notes: "", alertLevel: "none" }],
  measurements: [
    { id: "measure-1", measuredAt: now, weightKg: 64.2, systolic: 118, diastolic: 76 },
    { id: "measurement-1", measuredAt: now, weightKg: 70 },
  ],
  messages: [{ id: "message-welcome", body: "Bonjour", sentAt: now, sender: "care-team" }],
  attachments: [],
  consent: { careTeam: false, documents: false, measurements: false, symptoms: false, updatedAt: null },
  record: {
    bloodType: "Non renseigné",
    allergies: ["Aucune allergie connue"],
    history: ["Dossier médical synchronisé avec HawaeMD", "Appendicectomie"],
    currentTreatments: ["Aucun traitement renseigné"],
  },
  notificationsEnabled: true,
};

describe("patient data migrations", () => {
  const data = parsePatientData(JSON.stringify(legacyPatientData));

  it("removes the 0.1.0 demo entries and keeps the patient's own data", () => {
    expect(data.appointments.map((item) => item.id)).toEqual(["appointment-1"]);
    expect(data.measurements.map((item) => item.id)).toEqual(["measurement-1"]);
    expect(data.messages).toEqual([]);
    expect(data.symptoms).toHaveLength(1);
  });

  it("removes false record statements but keeps real ones", () => {
    expect(data.record.allergies).toEqual(["Non renseignées"]);
    expect(data.record.history).toEqual(["Appendicectomie"]);
  });

  it("migrates legacy reminders", () => {
    expect(data.reminders[0]).toMatchObject({
      id: "reminder-old",
      type: "medication",
      frequency: "daily",
      enabled: true,
    });
    expect(data.reminders[0]).not.toHaveProperty("kind");
    expect(data.reminders[0]).not.toHaveProperty("completed");
  });

  it("hides notification details by default", () => {
    expect(data.notificationsEnabled).toBe(true);
    expect(data.notificationDetails).toBe(false);
  });

  it("round-trips through the versioned envelope", () => {
    const serialized = serializePatientData(data);
    expect(JSON.parse(serialized).schemaVersion).toBe(PATIENT_SCHEMA_VERSION);
    expect(parsePatientData(serialized)).toEqual(data);
  });
});

describe("patient data validation", () => {
  it("rejects invalid data instead of repairing it", () => {
    const broken = { ...defaultPatientData(), measurements: [{ id: "m", measuredAt: now, weightKg: "soixante" }] };
    expect(() => parsePatientData(JSON.stringify({ schemaVersion: PATIENT_SCHEMA_VERSION, data: broken }))).toThrow();
    expect(() => parsePatientData("{pas du json")).toThrow();
    expect(() => parsePatientData("[]")).toThrow();
  });

  it("refuses data written by a newer version of the app", () => {
    expect(() =>
      parsePatientData(JSON.stringify({ schemaVersion: PATIENT_SCHEMA_VERSION + 1, data: defaultPatientData() })),
    ).toThrow(/newer/);
  });
});

describe("cycle settings migrations", () => {
  it("gives an existing pregnancy its own dating", () => {
    const settings = parseCycleSettings(
      JSON.stringify({ careMode: "pregnancy", lastPeriodStart: "2026-01-10", onboardingComplete: true }),
    );
    expect(settings.pregnancyLastPeriodStart).toBe("2026-01-10");
  });

  it("seeds the period history with the period entered at onboarding", () => {
    const settings = parseCycleSettings(
      JSON.stringify({ careMode: "cycle", lastPeriodStart: "2026-01-10", onboardingComplete: true }),
    );
    expect(settings.periodHistory).toEqual(["2026-01-10"]);
    const notOnboarded = parseCycleSettings(JSON.stringify({ careMode: "cycle", lastPeriodStart: "2026-01-10" }));
    expect(notOnboarded.periodHistory).toEqual([]);
  });

  it("leaves the pregnancy undated for other modes", () => {
    const settings = parseCycleSettings(JSON.stringify({ careMode: "cycle", lastPeriodStart: "2026-01-10" }));
    expect(settings.pregnancyLastPeriodStart).toBeNull();
    expect(settings.cycleLength).toBe(28);
  });

  it("round-trips and validates", () => {
    const settings = parseCycleSettings(JSON.stringify({ careMode: "pma", firstName: "Nour El Houda" }));
    const serialized = serializeCycleSettings(settings);
    expect(JSON.parse(serialized).schemaVersion).toBe(CYCLE_SCHEMA_VERSION);
    expect(parseCycleSettings(serialized)).toEqual(settings);
    expect(() => parseCycleSettings(JSON.stringify({ careMode: "autre" }))).toThrow();
    expect(() => parseCycleSettings(JSON.stringify({ lastPeriodStart: "01/02/2026" }))).toThrow();
  });
});

describe("v4 → v5: term at 41 weeks", () => {
  const v4 = (data: Record<string, unknown>) => JSON.stringify({ schemaVersion: 4, data });

  it("keeps the due date given by the care team", () => {
    // Due date 8 Oct 2026 entered before: last period stored as 1 Jan (280 days).
    const settings = parseCycleSettings(
      v4({ careMode: "pregnancy", pregnancyLastPeriodStart: "2026-01-01", pregnancyDatingSource: "clinician" }),
    );
    expect(settings.pregnancyLastPeriodStart).toBe("2026-01-08");
  });

  it("leaves a pregnancy dated from the last period unchanged", () => {
    const settings = parseCycleSettings(
      v4({ careMode: "pregnancy", pregnancyLastPeriodStart: "2026-01-01", pregnancyDatingSource: "lmp" }),
    );
    expect(settings.pregnancyLastPeriodStart).toBe("2026-01-01");
    expect(settings.pregnancySituation).toBe("standard");
  });
});

describe("v5 → v6: gestational diabetes described by its repercussion", () => {
  it("keeps the landmark the patient already saw", () => {
    const situation = (pregnancySituation: string) =>
      parseCycleSettings(JSON.stringify({ schemaVersion: 5, data: { careMode: "pregnancy", pregnancySituation } }))
        .pregnancySituation;
    expect(["standard", "gdm_diet", "gdm_insulin", "fgr"].map(situation)).toEqual([
      "standard",
      "gdm",
      "gdm_impact",
      "fgr",
    ]);
  });
});
