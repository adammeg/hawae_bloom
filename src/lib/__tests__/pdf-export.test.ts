import { buildFollowUpHtml, escapeHtml } from "@/src/lib/pdf-export";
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
