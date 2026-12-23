import type { EducationContent } from "../types";
import { REF } from "./references";

/**
 * Childhood vaccine calendar (Tunisia). ⚠️ Built from the points two secondary
 * sources agree on (December 2026); the Ministry of Health page could not be
 * read. To be checked against the health booklet before approval.
 */
export const VACCINE_SHEET_SLUG = "baby-vaccine-calendar";

export const VACCINE_VISITS = [
  { id: "birth", months: 0, vaccines: ["bcg", "hepB"] },
  { id: "m2", months: 2, vaccines: ["penta", "polio", "pneumo"] },
  { id: "m3", months: 3, vaccines: ["penta", "polio"] },
  { id: "m4", months: 4, vaccines: ["pneumo"] },
  { id: "m6", months: 6, vaccines: ["penta", "polio"] },
  { id: "m11", months: 11, vaccines: ["pneumo"] },
  { id: "m12", months: 12, vaccines: ["mr", "hepA"] },
  { id: "m18", months: 18, vaccines: ["dtp", "polio", "mr"] },
  { id: "y6", months: 72, vaccines: ["school"] },
] as const;

export type VaccineId = (typeof VACCINE_VISITS)[number]["vaccines"][number];
export type VaccineLanguage = "fr" | "en" | "ar" | "aeb";

export const VACCINE_NAMES: Record<VaccineLanguage, Record<VaccineId, string>> = {
  fr: {
    bcg: "BCG (tuberculose)",
    hepB: "Hépatite B",
    penta: "Pentavalent (DTC, hépatite B, Hib)",
    polio: "Polio",
    pneumo: "Pneumocoque",
    mr: "Rougeole et rubéole",
    hepA: "Hépatite A",
    dtp: "Rappel DTC",
    school: "Rappel scolaire (contenu à vérifier avec le centre de santé)",
  },
  en: {
    bcg: "BCG (tuberculosis)",
    hepB: "Hepatitis B",
    penta: "Pentavalent (DTP, hepatitis B, Hib)",
    polio: "Polio",
    pneumo: "Pneumococcus",
    mr: "Measles and rubella",
    hepA: "Hepatitis A",
    dtp: "DTP booster",
    school: "School booster (check the content with the health centre)",
  },
  ar: {
    bcg: "بي سي جي (السل)",
    hepB: "التهاب الكبد ب",
    penta: "اللقاح الخماسي",
    polio: "شلل الأطفال",
    pneumo: "المكوّرات الرئوية",
    mr: "الحصبة والحصبة الألمانية",
    hepA: "التهاب الكبد أ",
    dtp: "تذكير الخناق والكزاز والسعال الديكي",
    school: "تذكير مدرسي (يُتحقّق من محتواه لدى مركز الصحة)",
  },
  aeb: {
    bcg: "بي سي جي (السلّ)",
    hepB: "بوصفّير ب",
    penta: "التلقيح الخماسي",
    polio: "الشلل",
    pneumo: "جرثومة الرية",
    mr: "البوحمرون والحميرة",
    hepA: "بوصفّير أ",
    dtp: "تذكير الثلاثي",
    school: "تذكير المدرسة (ثبّتي مع المستوصف شنوّة فيه)",
  },
};

export const VACCINE_AGES: Record<VaccineLanguage, (months: number) => string> = {
  fr: (m) => (m === 0 ? "À la naissance" : m < 24 ? `${m} mois` : `${m / 12} ans`),
  en: (m) => (m === 0 ? "At birth" : m < 24 ? `${m} months` : `${m / 12} years`),
  ar: (m) => (m === 0 ? "عند الولادة" : m < 24 ? `${m} أشهر` : `${m / 12} سنوات`),
  aeb: (m) => (m === 0 ? "عند الولادة" : m < 24 ? `${m} شهور` : `${m / 12} سنين`),
};

const SHEET: Record<VaccineLanguage, { title: string; summary: string }> = {
  fr: {
    title: "Le calendrier vaccinal de bébé",
    summary:
      "Les vaccins de la naissance à 6 ans en Tunisie. Le carnet de santé et le centre de santé de base font foi.",
  },
  en: {
    title: "Your baby's vaccine calendar",
    summary: "Vaccines from birth to 6 years in Tunisia. The health booklet and the local health centre prevail.",
  },
  ar: {
    title: "رزنامة تلقيح الرضيع",
    summary: "التلاقيح من الولادة إلى 6 سنوات في تونس. المرجع هو دفتر الصحة ومركز الصحة الأساسية.",
  },
  aeb: { title: "تلاقح الصغير", summary: "التلاقح من الولادة حتى 6 سنين في تونس. المرجع هو كرني الصحة والمستوصف." },
};

export function vaccineSheetText(language: VaccineLanguage) {
  return {
    ...SHEET[language],
    sections: VACCINE_VISITS.map((visit) => ({
      heading: VACCINE_AGES[language](visit.months),
      body: visit.vaccines.map((vaccine) => VACCINE_NAMES[language][vaccine]).join(", "),
    })),
  };
}

export function vaccineSheetContent(base: Pick<EducationContent, "author" | "reviewDueAt">): EducationContent {
  return {
    slug: VACCINE_SHEET_SLUG,
    version: 1,
    category: "prevention",
    targetPopulation: "Parents d'un enfant de 0 à 6 ans",
    ...vaccineSheetText("fr"),
    references: [REF.tnEssentialCare],
    jurisdictions: ["TN"],
    author: base.author,
    reviewDueAt: base.reviewDueAt,
    status: "in_review",
  };
}
