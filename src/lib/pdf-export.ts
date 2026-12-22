import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { upcomingAppointments } from "@/src/lib/appointments";
import { formatGlucose } from "@/src/lib/measurement-alerts";
import type { CycleSettings } from "@/src/state/cycle-context";
import { associatedSymptomLabels } from "@/src/lib/symptom-entry";
import type { PatientData } from "@/src/types/patient";

const CARE_MODE_LABELS: Record<CycleSettings["careMode"], string> = {
  cycle: "Cycle & gynécologie",
  pregnancy: "Grossesse",
  pma: "Parcours PMA",
};

export function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!,
  );
}

/** Builds the HTML of the follow-up report (shared by the PDF export and the web print view). */
export function buildFollowUpHtml(settings: CycleSettings, data: PatientData): string {
  const rows = data.measurements
    .map((item) => {
      const hormones = [
        item.lhMiUml !== undefined ? `LH ${item.lhMiUml} mUI/mL` : "",
        item.fshMiUml !== undefined ? `FSH ${item.fshMiUml} mUI/mL` : "",
        item.progesteroneNgMl !== undefined ? `Progestérone ${item.progesteroneNgMl} ng/mL` : "",
        item.estradiolPgMl !== undefined ? `Œstradiol ${item.estradiolPgMl} pg/mL` : "",
        item.prolactinNgMl !== undefined ? `Prolactinémie ${item.prolactinNgMl} ng/mL` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      const glucoseContext =
        item.glucoseTiming === "fasting"
          ? "à jeun"
          : item.glucoseTiming === "1h"
            ? "à 1 h"
            : item.glucoseTiming === "2h"
              ? "à 2 h"
              : "autre";
      return `<tr><td>${new Date(item.measuredAt).toLocaleDateString("fr-FR")}</td><td>${item.weightKg ?? "—"}</td><td>${item.systolic && item.diastolic ? `${item.systolic}/${item.diastolic}` : "—"}</td><td>${item.glucoseMgDl !== undefined ? `${formatGlucose(item.glucoseMgDl)} (${glucoseContext})` : "—"}</td><td>${hormones || "—"}</td></tr>`;
    })
    .join("");
  const symptoms = data.symptoms
    .slice(0, 20)
    .map(
      (item) =>
        `<li><strong>${escapeHtml(item.symptom)}</strong> · ${item.severity}/10 · ${new Date(item.createdAt).toLocaleDateString("fr-FR")}${item.associatedSymptoms?.length ? ` · Associé à : ${escapeHtml(associatedSymptomLabels(item).join(", "))}` : ""}${item.notes ? ` — ${escapeHtml(item.notes)}` : ""}</li>`,
    )
    .join("");
  const appointments = upcomingAppointments(data.appointments, new Date())
    .map((item) => `<li>${escapeHtml(item.doctorName)} · ${new Date(item.startsAt).toLocaleString("fr-FR")}</li>`)
    .join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial;color:#193B3B;padding:28px}h1{color:#0A5C5C}h2{color:#A94866;margin-top:28px}.badge{display:inline-block;background:#F9E8ED;padding:7px 12px;border-radius:12px}table{width:100%;border-collapse:collapse;font-size:10px}td,th{border-bottom:1px solid #E5ECE9;padding:7px;text-align:left;vertical-align:top}li{margin:7px 0}.notice{margin-top:30px;padding:12px;background:#EFF8F6;font-size:11px}</style></head><body><h1>HawaeMD · Export du suivi</h1><p>Généré le ${escapeHtml(new Date().toLocaleString("fr-FR"))}</p><p>Patiente : <strong>${escapeHtml(settings.firstName || "Non renseigné")}</strong></p><p class="badge">Mode : ${escapeHtml(CARE_MODE_LABELS[settings.careMode])}</p><h2>Mesures</h2><table><thead><tr><th>Date</th><th>Poids (kg)</th><th>Tension (mmHg)</th><th>Glycémie</th><th>Bilan hormonal</th></tr></thead><tbody>${rows || "<tr><td colspan='5'>Aucune mesure</td></tr>"}</tbody></table><h2>Symptômes récents</h2><ul>${symptoms || "<li>Aucune entrée</li>"}</ul><h2>Rendez-vous à venir</h2><ul>${appointments || "<li>Aucun rendez-vous</li>"}</ul><p class="notice">Document généré par la patiente. Ces informations ne remplacent pas le dossier médical ni l’avis d’un professionnel de santé.</p></body></html>`;
  return html;
}

export async function exportFollowUpPdf(settings: CycleSettings, data: PatientData): Promise<void> {
  const html = buildFollowUpHtml(settings, data);
  if (Platform.OS === "web") {
    // Print the report itself, not the app screen.
    if (typeof window === "undefined") return;
    const report = window.open("", "_blank");
    if (!report) return;
    report.document.open();
    report.document.write(html);
    report.document.close();
    report.focus();
    report.print();
    return;
  }
  const result = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync())
    await Sharing.shareAsync(result.uri, { mimeType: "application/pdf", dialogTitle: "Exporter mon suivi HawaeMD" });
}
