import { defineTexts } from "../core";

/** Labels of emergency numbers (the numbers themselves stay in src/data/emergency-numbers.ts). */
export const tEmergency = defineTexts({
  fr: {
    tunisia: "Tunisie",
    france: "France",
    samu: "SAMU {number}",
    police: "Police {number}",
    helplineTN: "Ligne verte violences faites aux femmes {number}",
    helplineFR: "Violences Femmes Info {number}",
  },
  ar: {
    tunisia: "تونس",
    france: "فرنسا",
    samu: "الإسعاف {number}",
    police: "الشرطة {number}",
    helplineTN: "الخط الأخضر للعنف ضد المرأة {number}",
    helplineFR: "خط الاستماع لضحايا العنف (فرنسا) {number}",
  },
  en: {
    tunisia: "Tunisia",
    france: "France",
    samu: "Ambulance (SAMU) {number}",
    police: "Police {number}",
    helplineTN: "Free helpline for violence against women {number}",
    helplineFR: "Violences Femmes Info helpline {number}",
  },
  aeb: {
    tunisia: "تونس",
    france: "فرنسا",
    samu: "الإسعاف (SAMU) {number}",
    police: "البوليس {number}",
    helplineTN: "الخط الأخضر متاع العنف ضد النساء {number}",
    helplineFR: "خط الاستماع لضحايا العنف (فرنسا) {number}",
  },
});
