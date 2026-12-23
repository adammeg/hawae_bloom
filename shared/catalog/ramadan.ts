import type { EducationContent } from "../types";
import { REF } from "./references";

/**
 * Ramadan guide: one reviewable sheet, one section per situation. The journey
 * screen shows the sections matching what the woman selects.
 */
export const RAMADAN_GUIDE_SLUG = "ramadan-guide";

/** Order of the sections in the sheet: the screen relies on it. */
export const RAMADAN_TOPICS = ["general", "pregnancy", "breastfeeding", "diabetes", "pill", "periods"] as const;
export type RamadanTopic = (typeof RAMADAN_TOPICS)[number];

type RamadanText = {
  title: string;
  summary: string;
  sections: Record<RamadanTopic, [heading: string, body: string]>;
  warningSigns: string[];
};

export const RAMADAN_TEXTS: Record<"fr" | "en" | "ar" | "aeb", RamadanText> = {
  fr: {
    title: "Ramadan et santé des femmes",
    summary:
      "Grossesse, allaitement, diabète, pilule, règles : ce qu'il faut savoir avant de jeûner, et les signes qui imposent d'arrêter.",
    sections: {
      general: [
        "Avant et pendant le jeûne",
        "Parlez de votre santé à votre médecin ou à votre sage-femme avant le Ramadan, idéalement 6 à 8 semaines avant. Ne sautez pas le s'hour. Buvez de l'eau régulièrement entre la rupture du jeûne et l'aube, limitez le café, le thé et les aliments très salés ou très sucrés, et reposez-vous aux heures chaudes. L'islam prévoit des dispenses quand le jeûne met la santé en danger : votre référent religieux peut vous éclairer.",
      ],
      pregnancy: [
        "Si vous êtes enceinte",
        "La grossesse permet de ne pas jeûner. Les études n'ont pas montré d'effet net sur la prématurité ni sur le poids de naissance, mais elles sont de qualité limitée, elles ne renseignent pas sur les complications rares, et certaines évoquent des effets à long terme chez l'enfant, surtout au premier trimestre. Personne ne peut donc garantir que le jeûne est sans risque. La décision se prend avec votre équipe, selon votre grossesse. Si vous jeûnez, gardez vos rendez-vous et surveillez les mouvements du bébé.",
      ],
      breastfeeding: [
        "Si vous allaitez",
        "L'allaitement permet aussi de ne pas jeûner. La composition du lait en protéines, sucres et graisses change peu avec le jeûne, mais votre hydratation compte. Buvez bien entre l'iftar et le s'hour et allaitez à la demande. Surveillez les couches mouillées et la prise de poids du bébé. S'il mouille moins ses couches, réclame sans cesse ou grossit mal, ou si votre lait diminue, rompez le jeûne et consultez. La prudence est plus grande avant 6 mois, quand le bébé ne boit que votre lait.",
      ],
      diabetes: [
        "Si vous avez un diabète",
        "Si vous êtes enceinte avec un diabète, gestationnel ou connu avant la grossesse, le jeûne est déconseillé. Hors grossesse, faites évaluer votre risque avant le Ramadan : les traitements et leurs horaires doivent souvent être adaptés, et le jeûne est déconseillé en cas de diabète de type 1 ou mal équilibré. Si vous jeûnez, contrôlez votre glycémie dans la journée : cela ne rompt pas le jeûne. Rompez immédiatement le jeûne si la glycémie est inférieure à 0,70 g/L ou supérieure à 3 g/L, ou en cas de malaise.",
      ],
      pill: [
        "Si vous prenez la pilule",
        "Choisissez une heure entre l'iftar et le s'hour et gardez-la tout le mois. Pour changer d'heure, avancez la prise plutôt que de la retarder. La pilule sans œstrogène (progestative) tolère peu de retard : demandez à votre médecin ou à votre pharmacien avant de la déplacer. En cas de vomissements dans les heures qui suivent la prise, ou de diarrhée importante, la protection peut diminuer : demandez conseil et utilisez un préservatif.",
      ],
      periods: [
        "Vos règles pendant le Ramadan",
        "Le jeûne peut provoquer de petites irrégularités du cycle, le plus souvent passagères. Vouloir reporter ses règles avec un traitement hormonal demande un avis médical : ces traitements sont contre-indiqués dans certains cas, par exemple après une phlébite ou une embolie, et ne se prennent jamais avec la boîte d'une autre. Consultez plusieurs semaines à l'avance.",
      ],
    },
    warningSigns: [
      "Vertiges, malaise, évanouissement ou faiblesse inhabituelle",
      "Urines très foncées ou très rares, soif intense, maux de tête qui persistent",
      "Vomissements répétés ou fièvre",
      "Enceinte : bébé qui bouge moins",
      "Enceinte : contractions régulières ou douloureuses, saignement ou perte de liquide",
      "Diabète : tremblements, sueurs, confusion, glycémie inférieure à 0,70 g/L ou supérieure à 3 g/L",
    ],
  },
  en: {
    title: "Ramadan and women's health",
    summary:
      "Pregnancy, breastfeeding, diabetes, the pill, periods: what to know before fasting, and the signs that mean you must stop.",
    sections: {
      general: [
        "Before and during the fast",
        "Talk to your doctor or midwife about your health before Ramadan, ideally 6 to 8 weeks ahead. Do not skip suhoor. Drink water regularly between iftar and dawn, limit coffee, tea and very salty or very sweet food, and rest during the hot hours. Islam provides exemptions when fasting endangers health: a religious adviser can guide you.",
      ],
      pregnancy: [
        "If you are pregnant",
        "Pregnancy allows you not to fast. Studies have not shown a clear effect on preterm birth or birth weight, but their quality is limited, they say nothing about rare complications, and some suggest long-term effects in the child, especially with fasting in the first trimester. So nobody can guarantee that fasting is risk-free. Decide with your care team, according to your pregnancy. If you fast, keep your appointments and watch your baby's movements.",
      ],
      breastfeeding: [
        "If you are breastfeeding",
        "Breastfeeding also allows you not to fast. The protein, sugar and fat content of milk changes little with fasting, but your hydration matters. Drink well between iftar and suhoor and feed on demand. Watch wet nappies and your baby's weight gain. If there are fewer wet nappies, constant crying for feeds or poor weight gain, or your milk drops, break the fast and see a professional. Be more careful before 6 months, when your milk is the baby's only food.",
      ],
      diabetes: [
        "If you have diabetes",
        "If you are pregnant with diabetes, gestational or existing before pregnancy, fasting is not advised. Outside pregnancy, have your risk assessed before Ramadan: treatments and their timing often need adjusting, and fasting is not advised with type 1 or poorly controlled diabetes. If you fast, check your blood sugar during the day: this does not break the fast. Break the fast at once if it is below 0.70 g/L or above 3 g/L, or if you feel unwell.",
      ],
      pill: [
        "If you take the pill",
        "Choose a time between iftar and suhoor and keep it all month. To change the time, take the pill earlier rather than later. The progestogen-only pill allows very little delay: ask your doctor or pharmacist before moving it. Vomiting in the hours after taking it, or severe diarrhoea, can reduce protection: ask for advice and use a condom.",
      ],
      periods: [
        "Your period during Ramadan",
        "Fasting may cause slight cycle irregularities, usually temporary. Delaying your period with hormones needs medical advice: these treatments are unsuitable in some cases, for example after a blood clot, and must never be taken from someone else's pack. See a doctor several weeks ahead.",
      ],
    },
    warningSigns: [
      "Dizziness, feeling faint, fainting or unusual weakness",
      "Very dark or very little urine, intense thirst, persistent headache",
      "Repeated vomiting or fever",
      "Pregnant: the baby moves less",
      "Pregnant: regular or painful contractions, bleeding or fluid loss",
      "Diabetes: shaking, sweating, confusion, blood sugar below 0.70 g/L or above 3 g/L",
    ],
  },
  ar: {
    title: "رمضان وصحة المرأة",
    summary: "الحمل، الرضاعة، السكري، حبوب منع الحمل، الدورة: ما يجب معرفته قبل الصيام، والعلامات التي توجب الإفطار.",
    sections: {
      general: [
        "قبل الصيام وأثناءه",
        "تحدّثي مع طبيبك أو القابلة عن صحتك قبل رمضان، ويُستحسن قبله بـ6 إلى 8 أسابيع. لا تتركي السحور. اشربي الماء بانتظام بين الإفطار والفجر، وقلّلي من القهوة والشاي والأطعمة شديدة الملوحة أو الحلاوة، واستريحي في ساعات الحر. في الإسلام رُخص عندما يهدد الصيام الصحة، ويمكنك سؤال مرجعك الديني.",
      ],
      pregnancy: [
        "إذا كنتِ حاملًا",
        "الحمل يبيح عدم الصيام. لم تُظهر الدراسات أثرًا واضحًا على الولادة المبكرة أو وزن المولود، لكن جودتها محدودة، ولا تفيد بشيء عن المضاعفات النادرة، وبعضها يشير إلى آثار بعيدة المدى على الطفل، خاصة في الثلث الأول. لذلك لا يمكن لأحد أن يضمن أن الصيام بلا خطر. القرار يُتخذ مع الفريق الطبي حسب حملك. إن صمتِ فحافظي على مواعيدك وراقبي حركة الجنين.",
      ],
      breastfeeding: [
        "إذا كنتِ مرضعًا",
        "الرضاعة تبيح كذلك عدم الصيام. يتغيّر محتوى الحليب من البروتين والسكر والدهون قليلًا مع الصيام، لكن ترطيب جسمك مهم. اشربي جيدًا بين الإفطار والسحور وأرضعي عند الطلب. راقبي الحفاضات المبللة ووزن الرضيع. إن قلّ بلل الحفاضات أو صار يطلب الرضاعة باستمرار أو لا يزداد وزنه، أو قلّ حليبك، فأفطري واستشيري. الحذر أكبر قبل عمر 6 أشهر حين يكون حليبك غذاءه الوحيد.",
      ],
      diabetes: [
        "إذا كان لديك سكري",
        "إن كنتِ حاملًا ولديك سكري، سواء سكري الحمل أو سكري سابق للحمل، فلا يُنصح بالصيام. خارج الحمل، قيّمي الخطر مع طبيبك قبل رمضان: كثيرًا ما تحتاج الأدوية ومواعيدها إلى تعديل، ولا يُنصح بالصيام مع السكري من النوع الأول أو غير المنضبط. إن صمتِ فافحصي سكر الدم خلال النهار، فذلك لا يفطر. أفطري فورًا إن كان أقل من 0.70 غ/ل أو أكثر من 3 غ/ل، أو عند الشعور بالإعياء.",
      ],
      pill: [
        "إذا كنتِ تتناولين حبوب منع الحمل",
        "اختاري ساعة بين الإفطار والسحور وحافظي عليها طوال الشهر. لتغيير الساعة، قدّمي موعد الحبة ولا تؤخّريه. الحبوب الخالية من الإستروجين لا تحتمل التأخير كثيرًا: اسألي الطبيب أو الصيدلي قبل تغيير موعدها. القيء خلال الساعات التالية للحبة أو الإسهال الشديد قد يقلّل الحماية: اطلبي النصيحة واستعملوا الواقي.",
      ],
      periods: [
        "دورتك خلال رمضان",
        "قد يسبب الصيام اضطرابًا بسيطًا في الدورة، وغالبًا ما يزول. تأخير الدورة بعلاج هرموني يحتاج إلى رأي طبي: هذه العلاجات ممنوعة في بعض الحالات، مثلًا بعد جلطة في الأوردة أو الرئة، ولا تؤخذ أبدًا من علبة امرأة أخرى. استشيري قبل رمضان بعدة أسابيع.",
      ],
    },
    warningSigns: [
      "دوار أو إعياء أو إغماء أو ضعف غير معتاد",
      "بول داكن جدًا أو قليل جدًا، عطش شديد، صداع مستمر",
      "قيء متكرر أو حمى",
      "الحامل: قلّت حركة الجنين",
      "الحامل: انقباضات منتظمة أو مؤلمة، نزيف أو نزول سائل",
      "السكري: رعشة، تعرّق، تشوّش، سكر أقل من 0.70 غ/ل أو أكثر من 3 غ/ل",
    ],
  },
  aeb: {
    title: "رمضان وصحة المرا",
    summary: "الحمل، الرضاعة، السكّر، الحرابش، العادة: شنوّة لازمك تعرفي قبل ما تصومي، والعلامات اللي لازم تفطري فيها.",
    sections: {
      general: [
        "قبل الصوم وفي وقتو",
        "احكي مع طبيبك ولا القابلة على صحتك قبل رمضان، وأحسن قبلو بـ6 حتى 8 جمعات. ما تخلّيش السحور. اشربي الماء شوية بشوية بين المغرب والفجر، نقّصي من القهوة والتاي والماكلة المالحة ولا الحلوة برشا، وارتاحي في وقت السخانة. الدين فيه رخصة كي الصوم يضرّ بالصحة، تنجّمي تسألي شيخ تثيقي فيه.",
      ],
      pregnancy: [
        "إذا كنتي حبلى",
        "الحمل يعطيك الحق ما تصوميش. الدراسات ما بيّنتش تأثير واضح على الولادة قبل الوقت ولا على وزن الرضيع، أما جودتها محدودة، وما تقول شي على المشاكل النادرة، وبعضها تلمّح لتأثيرات على المدى البعيد على الصغير، خاصة في الثلاثة شهورة اللوالة. يعني حتى حد ما ينجّم يضمنلك اللي الصوم ما فيه حتى خطر. القرار تاخذيه مع طبيبك حسب حملك. إذا صمتي، ما تفوّتيش المواعيد وتبّعي حركة البيبي.",
      ],
      breastfeeding: [
        "إذا كنتي ترضّعي",
        "الرضاعة زادة تعطيك الحق ما تصوميش. البروتين والسكّر والدهن في الحليب ما يتبدّلوش برشا بالصوم، أما الماء في بدنك مهم. اشربي مليح بين الفطور والسحور ورضّعي وقت ما يطلب. تبّعي الكوش المبلولة ووزن الصغير. إذا ولّى يبلّ أقل، ولا يطلب الحليب ديما، ولا ما يزيدش في الوزن، ولا حليبك نقص، افطري وشاوري الطبيب. ردّي بالك أكثر قبل 6 شهورة كي يبدا حليبك ماكلتو الوحيدة.",
      ],
      diabetes: [
        "إذا عندك السكّر",
        "إذا كنتي حبلى وعندك السكّر، متاع الحمل ولا من قبل، ما ننصحوكش بالصوم. خارج الحمل، قيّمي الخطر مع طبيبك قبل رمضان: برشا مرّات لازم تتبدّل الدواء ولا أوقاتو، وما يتنصحش بالصوم مع السكّر من النوع الأول ولا اللي ما هوش مقيود. إذا صمتي، قيسي السكّر في النهار، القياس ما يفطّرش. افطري فيسع إذا كان أقل من 0.70 غ/ل ولا أكثر من 3 غ/ل، ولا حسّيتي روحك تاعبة.",
      ],
      pill: [
        "إذا تاخذي في حرابش منع الحمل",
        "اختاري وقت بين المغرب والسحور وشدّيه الشهر الكل. باش تبدّلي الوقت، قدّمي الحربوشة وما توخّريهاش. الحربوشة اللي ما فيهاش أستروجين ما تحملش التأخير: اسألي الطبيب ولا الصيدلي قبل ما تبدّلي وقتها. إذا تقيّيتي في السوايع اللي بعدها ولا عندك إسهال قوي، الحماية تنجّم تنقص: اطلبي النصيحة واستعملوا الواقي.",
      ],
      periods: [
        "العادة في رمضان",
        "الصوم ينجّم يعمل لخبطة صغيرة في العادة، وغالبًا تتعدّى. تأخير العادة بدوا هرموني لازمو رأي طبيب: الأدوية هاذي ممنوعة في بعض الحالات، مثلًا بعد جلطة في العروق ولا الرية، وعمرك ما تاخذيها من باكو مرا أخرى. شاوري قبل رمضان بجمعات.",
      ],
    },
    warningSigns: [
      "دوخة، تعب كبير، غشية ولا ضعف موش متاع العادة",
      "بول غامق برشا ولا قليل برشا، عطش قوي، وجيعة راس ما تتعدّاش",
      "تقيّا متكرّر ولا سخانة",
      "الحبلى: البيبي ولّى يتحرّك أقل",
      "الحبلى: تقلّصات منتظمة ولا توجع، دم ولا ماء نازل",
      "السكّر: رعشة، عرق، تخلويض، سكّر أقل من 0.70 غ/ل ولا أكثر من 3 غ/ل",
    ],
  },
};

export function ramadanSections(language: keyof typeof RAMADAN_TEXTS): EducationContent["sections"] {
  return RAMADAN_TOPICS.map((topic) => {
    const [heading, body] = RAMADAN_TEXTS[language].sections[topic];
    return { heading, body };
  });
}

/** The guide as an education content, for the medical review workflow. */
export function ramadanGuideContent(base: Pick<EducationContent, "author" | "reviewDueAt">): EducationContent {
  return {
    slug: RAMADAN_GUIDE_SLUG,
    // Bump at every change of the text: a new version goes back to medical review.
    version: 1,
    title: RAMADAN_TEXTS.fr.title,
    category: "prevention",
    targetPopulation: "Femmes qui envisagent de jeûner : grossesse, allaitement, diabète, pilule, règles",
    summary: RAMADAN_TEXTS.fr.summary,
    sections: ramadanSections("fr"),
    warningSigns: RAMADAN_TEXTS.fr.warningSigns,
    references: [REF.idfDarRamadan, REF.ramadanPregnancyReview, REF.ramadanOffspring, REF.ramadanHumanMilk],
    jurisdictions: ["TN", "INT"],
    author: base.author,
    reviewDueAt: base.reviewDueAt,
    status: "in_review",
  };
}
