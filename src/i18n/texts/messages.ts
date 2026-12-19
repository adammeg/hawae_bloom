import { defineTexts } from "../core";

/** Messages screen (demo: personal notes, not sent). */
export const tMessages = defineTexts({
  fr: {
    title: "Messagerie",
    subtitle: "Bientôt reliée à votre équipe HawaeMD",
    demoTitle: "Messagerie en démonstration",
    demoText:
      "Vos messages restent sur ce téléphone : ils ne sont envoyés à personne et personne n’y répondra. Pour toute question médicale, contactez directement votre professionnelle de santé.",
    urgent: "Pour une urgence, appelez le {label} ({country}).",
    placeholder: "Note personnelle (non transmise)…",
    save: "Enregistrer la note",
  },
  ar: {
    title: "الرسائل",
    subtitle: "ستُربط قريبًا بفريقكِ في HawaeMD",
    demoTitle: "الرسائل في نسخة تجريبية",
    demoText:
      "تبقى رسائلكِ على هذا الهاتف: لا تُرسل إلى أي أحد ولن يردّ عليها أحد. لأي سؤال طبي، اتصلي مباشرة بمختصّة الصحة.",
    urgent: "في حالة طارئة، اتصلي بـ {label} ({country}).",
    placeholder: "ملاحظة شخصية (لا تُرسل)…",
    save: "حفظ الملاحظة",
  },
  en: {
    title: "Messages",
    subtitle: "Soon connected to your HawaeMD team",
    demoTitle: "Messages in demo mode",
    demoText:
      "Your messages stay on this phone: they are sent to no one and no one will reply. For any medical question, contact your health professional directly.",
    urgent: "In an emergency, call {label} ({country}).",
    placeholder: "Personal note (not sent)…",
    save: "Save the note",
  },
  aeb: {
    title: "الميساجات",
    subtitle: "قريب تتربط بالفريق متاعك في HawaeMD",
    demoTitle: "الميساجات تجريبية",
    demoText:
      "الميساجات متاعك يبقاو في التليفون هذا: ما يتبعثو لحتى حد وحتى حد ما باش يجاوب. لأي سؤال طبّي، عيّطي طول للمختصّة في الصحّة.",
    urgent: "في حالة طارئة، عيّطي لـ {label} ({country}).",
    placeholder: "ملاحظة شخصية (ما تتبعثش)…",
    save: "سجّل الملاحظة",
  },
});
