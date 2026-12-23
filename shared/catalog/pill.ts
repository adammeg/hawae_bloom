import type { EducationContent } from "../types";
import { REF } from "./references";

/** Missed pill guidance. The 12 h threshold and 7 days of condoms follow French practice: to be reviewed. */
export const PILL_SHEET_SLUG = "missed-pill";

export const PILL_TEXTS: Record<
  "fr" | "en" | "ar" | "aeb",
  Pick<EducationContent, "title" | "summary" | "sections">
> = {
  fr: {
    title: "Oubli de pilule : que faire",
    summary: "La conduite à tenir dépend du type de pilule et du retard. La notice de votre pilule fait foi.",
    sections: [
      {
        heading: "Pilule avec œstrogène : retard de moins de 12 heures",
        body: "Prenez le comprimé oublié tout de suite, puis continuez à l'heure habituelle. Vous restez protégée.",
      },
      {
        heading: "Pilule avec œstrogène : retard de plus de 12 heures",
        body: "Prenez le dernier comprimé oublié, même si vous en prenez deux le même jour, et continuez la plaquette. Utilisez un préservatif pendant 7 jours. S'il reste moins de 7 comprimés actifs, enchaînez avec la plaquette suivante sans pause. Après un rapport sans préservatif dans les 5 derniers jours, demandez la contraception d'urgence.",
      },
      {
        heading: "Pilule sans œstrogène (progestative)",
        body: "Le retard toléré est de 3 heures pour le lévonorgestrel et de 12 heures pour le désogestrel ; pour les autres, lisez la notice. Au-delà, prenez le comprimé oublié, continuez, et utilisez un préservatif pendant 7 jours. Après un rapport non protégé, demandez la contraception d'urgence.",
      },
      {
        heading: "La contraception d'urgence",
        body: "Elle est d'autant plus efficace qu'elle est prise tôt. Demandez-la à la pharmacie ou au centre de planning familial. Si les règles ne viennent pas comme prévu, faites un test de grossesse.",
      },
    ],
  },
  en: {
    title: "Missed pill: what to do",
    summary: "What to do depends on the type of pill and how late you are. Your pill's leaflet prevails.",
    sections: [
      {
        heading: "Pill with oestrogen: less than 12 hours late",
        body: "Take the missed tablet now, then carry on at the usual time. You are still protected.",
      },
      {
        heading: "Pill with oestrogen: more than 12 hours late",
        body: "Take the last missed tablet, even if that means two in one day, and carry on with the pack. Use a condom for 7 days. With fewer than 7 active tablets left, start the next pack without a break. After sex without a condom in the last 5 days, ask for emergency contraception.",
      },
      {
        heading: "Pill without oestrogen (progestogen-only)",
        body: "The delay allowed is 3 hours for levonorgestrel and 12 hours for desogestrel; for others, read the leaflet. Beyond that, take the missed tablet, carry on, and use a condom for 7 days. After unprotected sex, ask for emergency contraception.",
      },
      {
        heading: "Emergency contraception",
        body: "The sooner it is taken, the better it works. Ask at a pharmacy or a family planning centre. If your period does not come as expected, take a pregnancy test.",
      },
    ],
  },
  ar: {
    title: "نسيان حبة منع الحمل: ماذا أفعل",
    summary: "يتوقف التصرف على نوع الحبوب ومدة التأخير. المرجع هو نشرة دوائك.",
    sections: [
      {
        heading: "حبوب تحتوي الإستروجين: تأخير أقل من 12 ساعة",
        body: "خذي الحبة المنسية فورًا ثم تابعي في الموعد المعتاد. تبقين محمية.",
      },
      {
        heading: "حبوب تحتوي الإستروجين: تأخير أكثر من 12 ساعة",
        body: "خذي آخر حبة منسية، حتى لو أخذتِ حبتين في يوم واحد، وتابعي الشريط. استعملوا الواقي 7 أيام. إن بقي أقل من 7 حبوب فعّالة فابدئي الشريط التالي دون توقف. إن حدثت علاقة دون واقٍ خلال الأيام الخمسة الماضية فاطلبي منع الحمل الطارئ.",
      },
      {
        heading: "حبوب دون إستروجين",
        body: "التأخير المسموح 3 ساعات لليفونورجيستريل و12 ساعة للديزوجيستريل، ولغيرهما اقرئي النشرة. بعد ذلك خذي الحبة المنسية وتابعي واستعملوا الواقي 7 أيام. بعد علاقة دون حماية اطلبي منع الحمل الطارئ.",
      },
      {
        heading: "منع الحمل الطارئ",
        body: "كلما أُخذ مبكرًا كان أنجع. اطلبيه من الصيدلية أو من مركز التنظيم العائلي. إن لم تأتِ الدورة في موعدها فأجري اختبار حمل.",
      },
    ],
  },
  aeb: {
    title: "نسيتي الحربوشة: شنوّة تعملي",
    summary: "يتبدّل التصرّف حسب نوع الحربوشة وقدّاش تأخّرتي. الورقة اللي في الباكو هي المرجع.",
    sections: [
      {
        heading: "حربوشة فيها أستروجين: تأخير أقل من 12 ساعة",
        body: "خوذي الحربوشة المنسية توّا وكمّلي في وقتك العادي. مازلتي محمية.",
      },
      {
        heading: "حربوشة فيها أستروجين: تأخير أكثر من 12 ساعة",
        body: "خوذي آخر حربوشة نسيتيها، حتى كان تاخذي زوز في نهار، وكمّلي الباكو. استعملوا الواقي 7 أيام. إذا بقاو أقل من 7 حرابش، ابدي الباكو الجديد طول بلا راحة. إذا صارت علاقة بلا واقي في الخمسة أيام اللي فاتو، اطلبي حربوشة الطوارئ.",
      },
      {
        heading: "حربوشة بلا أستروجين",
        body: "التأخير المسموح 3 سوايع لليفونورجيستريل و12 ساعة للديزوجيستريل، والباقي اقراي الورقة. بعد هكا خوذي المنسية وكمّلي واستعملوا الواقي 7 أيام. بعد علاقة بلا حماية اطلبي حربوشة الطوارئ.",
      },
      {
        heading: "حربوشة الطوارئ",
        body: "كل ما تاخذيها بكري كل ما تخدم خير. اطلبيها من الفرمسية ولا من مركز التنظيم العائلي. إذا العادة ما جاتش في وقتها اعملي تحليل حمل.",
      },
    ],
  },
};

export function pillSheetContent(base: Pick<EducationContent, "author" | "reviewDueAt">): EducationContent {
  return {
    slug: PILL_SHEET_SLUG,
    version: 1,
    category: "reproductive_health",
    targetPopulation: "Femmes qui prennent une pilule contraceptive",
    ...PILL_TEXTS.fr,
    references: [REF.hasContraception],
    jurisdictions: ["TN", "INT"],
    author: base.author,
    reviewDueAt: base.reviewDueAt,
    status: "in_review",
  };
}
