import { defineTexts } from "../core";

/** Buttons that read a health sheet aloud. */
export const tAudio = defineTexts({
  fr: {
    listen: "Écouter",
    listenDerja: "Écouter en tounsi",
    stop: "Arrêter la lecture",
    noVoice: "Votre téléphone n’a pas de voix pour cette langue. Ajoutez-en une dans les réglages de synthèse vocale.",
  },
  en: {
    listen: "Listen",
    listenDerja: "Listen in Tunisian Arabic",
    stop: "Stop reading",
    noVoice: "Your phone has no voice for this language. Add one in the text-to-speech settings.",
  },
  ar: {
    listen: "استمعي",
    listenDerja: "استمعي بالدارجة التونسية",
    stop: "إيقاف القراءة",
    noVoice: "لا يوجد في هاتفك صوت لهذه اللغة. أضيفي صوتًا من إعدادات النطق.",
  },
  aeb: {
    listen: "اسمعي",
    listenDerja: "اسمعي بالتونسي",
    stop: "وقّفي القراية",
    noVoice: "تليفونك ما فيهوش صوت للغة هاذي. زيدي واحد من إعدادات النطق.",
  },
});
