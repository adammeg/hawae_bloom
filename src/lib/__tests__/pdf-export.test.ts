import { SYMPTOM_TEXTS } from "@/src/i18n/texts/symptoms-data";
import { buildFollowUpHtml, escapeHtml, periodLines, pregnancyLines } from "@/src/lib/pdf-export";
import { defaultCycleSettings, defaultPatientData } from "@/src/lib/persisted-state";

jest.mock("expo-print", () => ({}));
jest.mock("expo-sharing", () => ({}));

describe("follow-up report", () => {
  it("escapes HTML in patient-written text", () => {
    expect(escapeHtml(`<img src=x onerror='alert(1)'>`)).toBe("&lt;img src=x onerror=&#39;alert(1)&#39;&gt;");
  });

  it("includes measurements, symptoms and a readable care mode", () => {
    const data = defaultPatientData();
    data.measurements.push({
      id: "m",
      measuredAt: "2026-03-01T08:00:00.000Z",
      systolic: 145,
      diastolic: 92,
      glucoseMgDl: 95,
      glucoseTiming: "fasting",
    });
    data.symptoms.push({
      id: "s",
      createdAt: "2026-03-01T08:00:00.000Z",
      symptom: "Maux de tête <b>",
      severity: 7,
      notes: "",
      alertLevel: "contact",
    });
    const html = buildFollowUpHtml({ ...defaultCycleSettings(), careMode: "pregnancy", firstName: "Nour" }, data);
    expect(html).toContain("145/92");
    expect(html).toContain("0,95 g/L");
    expect(html).toContain("Maux de tête &lt;b&gt;");
    expect(html).toContain("Mode : Grossesse");
  });
});

describe("dates in the report", () => {
  const today = new Date(2026, 11, 23, 10);
  const pregnant = {
    ...defaultCycleSettings(),
    careMode: "pregnancy" as const,
    pregnancyLastPeriodStart: "2026-06-01",
  };

  it("gives the recorded periods and the average cycle", () => {
    const lines = periodLines({
      ...defaultCycleSettings(),
      periodHistory: ["2026-10-03", "2026-12-01", "2026-11-01"],
    }).join("\n");
    expect(lines).toContain("Dernières règles notées : 1 décembre 2026");
    expect(lines).toContain("Durée moyenne des cycles : 30 jours (2 derniers cycles, écart de 1 j)");
    expect(lines).toContain("1 novembre 2026 ; 3 octobre 2026");
  });

  it("never presents default values as periods she entered", () => {
    expect(periodLines({ ...defaultCycleSettings(), periodHistory: [] })).toEqual(["Aucune date de règles notée"]);
  });

  it("gives the gestational age, the dating and the term", () => {
    const lines = pregnancyLines(pregnant, today).join("\n");
    expect(lines).toContain("Âge gestationnel : 29 SA + 2 j au 23 décembre 2026");
    expect(lines).toContain("Premier jour des dernières règles : 1 juin 2026");
    expect(lines).toContain("Terme (41 SA) : 15 mars 2027");
  });

  it("does not show a derived date as the last period", () => {
    const lines = pregnancyLines({ ...pregnant, pregnancyDatingSource: "clinician" }, today).join("\n");
    expect(lines).toContain("terme donné par l’équipe de soins");
    expect(lines).not.toContain("Premier jour des dernières règles");
  });

  it("adds the landmark of a situation, and flags an impossible dating", () => {
    const twins = pregnancyLines({ ...pregnant, pregnancySituation: "twins_dc" }, today).join("\n");
    expect(twins).toContain("gémellaire bichoriale");
    expect(twins).toContain("37 SA à 38 SA + 6 j");
    const old = pregnancyLines({ ...pregnant, pregnancyLastPeriodStart: "2026-01-01" }, today).join("\n");
    expect(old).toContain("Datation à vérifier");
    expect(old).not.toContain("Âge gestationnel");
  });

  it("keeps the pregnancy section out of a cycle report", () => {
    const html = buildFollowUpHtml(defaultCycleSettings(), defaultPatientData());
    expect(html).toContain("<h2>Règles et cycles</h2>");
    expect(html).not.toContain("<h2>Grossesse</h2>");
  });
});

it("names in French, for the doctor, the symptoms noted in derja", () => {
  const data = defaultPatientData();
  data.symptoms.push({
    id: "s",
    createdAt: "2026-12-01T08:00:00.000Z",
    symptom: SYMPTOM_TEXTS.aeb.fever![0],
    associatedSymptoms: [SYMPTOM_TEXTS.aeb.headache![0]],
    associatedSeverities: [6],
    severity: 7,
    notes: "",
    alertLevel: "contact",
  });
  const html = buildFollowUpHtml(defaultCycleSettings(), data);
  expect(html).toContain("Fièvre ≥ 38 °C");
  expect(html).not.toContain(SYMPTOM_TEXTS.aeb.fever![0]);
  expect(html).not.toContain(SYMPTOM_TEXTS.aeb.headache![0]);
});
