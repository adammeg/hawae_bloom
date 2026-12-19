import type {
  AgeRange,
  CollectionSlug,
  CompletionCriteria,
  LifeStage,
  Mission,
  MissionCategory,
  QuizQuestion,
  SensitiveTopic,
} from "../types";

/**
 * Mission catalogue. Every mission has eligibility rules, an educational
 * objective, a linked (reviewed) content and a completion criterion. Medical
 * references and review dates live on the linked content.
 *
 * Rules enforced here and tested:
 * - Life-stage missions require the user to follow that stage AND the
 *   personalisation consent (they rely on life-stage flags).
 * - No mission rewards a measurement, an examination result, a pregnancy
 *   outcome or the disclosure of sensitive information.
 * - Self-report missions only confirm that an action was done: the health
 *   value itself (mood, symptom, date) never leaves the phone.
 */

type Options = {
  stages?: LifeStage[];
  topic?: SensitiveTopic;
  ageRanges?: AgeRange[];
  cooldownDays?: number;
  completion?: CompletionCriteria;
  collection?: CollectionSlug;
};

const STAGE_COLLECTION: Partial<Record<MissionCategory, CollectionSlug>> = {
  pregnancy: "mother",
  postpartum: "renewal",
  perimenopause: "wisdom",
  menopause: "wisdom",
};

function mission(
  slug: string,
  category: MissionCategory,
  title: string,
  objective: string,
  contentSlug: string,
  options: Options = {},
): Mission {
  const stages = options.stages ?? [];
  return {
    slug,
    category,
    title,
    objective,
    contentSlug,
    eligibility: {
      lifeStagesAny: stages,
      ageRanges: options.ageRanges,
      topic: options.topic,
      requiresPersonalisation: stages.length > 0,
    },
    cooldownDays: options.cooldownDays ?? 30,
    completion: options.completion ?? { type: "read", minSeconds: 30 },
    collectionAffinity: options.collection ?? STAGE_COLLECTION[category] ?? "bloom",
    status: "published",
  };
}

const read = (minSeconds = 30): CompletionCriteria => ({ type: "read", minSeconds });
const action = (prompt: string): CompletionCriteria => ({ type: "self_report", prompt });
const quiz = (questions: QuizQuestion[]): CompletionCriteria => ({ type: "quiz", questions, minCorrect: 1 });

const ADULT: AgeRange[] = ["18-24", "25-34", "35-44", "45-54", "55+"];
const SCREENING_AGES: AgeRange[] = ["25-34", "35-44", "45-54", "55+"];

export const MISSIONS: Mission[] = [
  // ---------------------------------------------------------------- Body awareness (everyone)
  mission(
    "breast-awareness",
    "body_awareness",
    "Connaître les changements normaux des seins",
    "Savoir quels changements sont habituels et lesquels faire vérifier, sans confondre cette attention avec le dépistage.",
    "breast-changes",
    { completion: read(40) },
  ),
  mission(
    "vaginal-discharge",
    "body_awareness",
    "Les pertes vaginales physiologiques",
    "Distinguer les pertes normales de celles qui doivent faire consulter.",
    "vaginal-discharge",
  ),
  mission(
    "discover-ovulation",
    "body_awareness",
    "Découvrir l'ovulation",
    "Comprendre l'ovulation et la période fertile, et pourquoi un calendrier n'est pas une contraception.",
    "ovulation",
    {
      completion: quiz([
        {
          id: "q1",
          question: "Combien de temps environ avant les règles suivantes l'ovulation a-t-elle lieu ?",
          choices: ["2 jours", "14 jours", "28 jours"],
          correctIndex: 1,
          explanation:
            "L'ovulation a lieu en général environ 14 jours avant les règles suivantes, même si la durée du cycle varie.",
        },
        {
          id: "q2",
          question: "Un calendrier d'ovulation est-il une méthode de contraception fiable ?",
          choices: ["Oui", "Non"],
          correctIndex: 1,
          explanation:
            "Non : la date d'ovulation varie d'un cycle à l'autre. Parlez contraception avec une professionnelle de santé.",
        },
      ]),
    },
  ),
  mission(
    "when-to-consult",
    "body_awareness",
    "Savoir quand consulter",
    "Reconnaître les situations qui demandent un avis rapide et celles qui justifient un rendez-vous.",
    "when-to-consult",
  ),

  // ---------------------------------------------------------------- Menstrual health
  mission(
    "record-period",
    "menstrual_health",
    "Noter vos règles, si vous le souhaitez",
    "Découvrir l'intérêt de suivre son cycle. La date reste sur votre téléphone et n'est jamais transmise.",
    "cycle-tracking",
    {
      cooldownDays: 21,
      completion: action("J'ai noté mes règles dans le calendrier, ou j'ai choisi de ne pas le faire aujourd'hui."),
    },
  ),
  mission(
    "cycle-variations",
    "menstrual_health",
    "Les variations du cycle",
    "Comprendre ce qui fait varier un cycle et quand en parler.",
    "cycle-variations",
  ),
  mission(
    "menstrual-pain",
    "menstrual_health",
    "Comprendre les douleurs de règles",
    "Savoir pourquoi les règles peuvent faire mal et quand une douleur doit être évaluée.",
    "menstrual-pain",
  ),
  mission(
    "discover-pms",
    "menstrual_health",
    "Le syndrome prémenstruel",
    "Reconnaître les symptômes prémenstruels et ce qui peut aider.",
    "pms",
  ),
  mission(
    "first-periods",
    "menstrual_health",
    "Les premières règles",
    "Savoir à quoi s'attendre et à qui poser ses questions.",
    "first-periods",
    { stages: ["adolescence"] },
  ),

  // ---------------------------------------------------------------- Emotional wellness
  mission(
    "mood-checkin",
    "emotional_wellness",
    "Prendre des nouvelles de vous",
    "Prendre une minute pour vous. Votre humeur reste privée, sur votre téléphone.",
    "emotional-wellbeing",
    {
      topic: "mental_health",
      cooldownDays: 1,
      completion: action("J'ai pris une minute pour faire le point sur mon humeur."),
    },
  ),
  mission(
    "stress-levels",
    "emotional_wellness",
    "Reconnaître votre niveau de stress",
    "Identifier les signes d'un stress prolongé et des pistes pour l'apaiser.",
    "stress",
    { topic: "mental_health" },
  ),
  mission(
    "breathing-exercise",
    "emotional_wellness",
    "Un exercice de respiration",
    "Expérimenter une respiration lente pendant deux minutes.",
    "breathing",
    { cooldownDays: 1, completion: action("J'ai fait l'exercice de respiration.") },
  ),
  mission(
    "relaxation",
    "emotional_wellness",
    "Des techniques de relaxation",
    "Découvrir des techniques simples pour relâcher la tension.",
    "relaxation",
    { cooldownDays: 14 },
  ),

  // ---------------------------------------------------------------- Prevention
  mission(
    "hpv-vaccination",
    "prevention",
    "La vaccination contre le HPV",
    "Comprendre à quoi sert le vaccin HPV et pour qui il est recommandé.",
    "hpv-vaccination",
    {
      completion: quiz([
        {
          id: "q1",
          question: "Le vaccin HPV remplace-t-il le dépistage du col de l'utérus ?",
          choices: ["Oui", "Non"],
          correctIndex: 1,
          explanation: "Non : le dépistage reste recommandé, même vaccinée.",
        },
        {
          id: "q2",
          question: "À quel moment le vaccin est-il le plus efficace ?",
          choices: ["Avant les premiers rapports", "Après 50 ans"],
          correctIndex: 0,
          explanation: "Il est plus efficace lorsqu'il est fait avant toute exposition au virus.",
        },
      ]),
    },
  ),
  mission(
    "cervical-screening",
    "prevention",
    "Le dépistage du cancer du col",
    "Savoir comment se passe le dépistage et à quel rythme il est recommandé.",
    "cervical-screening",
    { ageRanges: SCREENING_AGES, completion: read(40) },
  ),
  mission(
    "warning-signs",
    "prevention",
    "Les signes qui doivent faire consulter",
    "Connaître les signes gynécologiques qui ne doivent pas attendre.",
    "warning-signs-general",
  ),
  mission(
    "consultation-questions",
    "prevention",
    "Préparer vos questions",
    "Préparer une consultation gynécologique sereinement.",
    "consultation-questions",
    { completion: action("J'ai noté mes questions pour ma prochaine consultation.") },
  ),

  // ---------------------------------------------------------------- Lifestyle
  mission("hydration", "lifestyle", "Bien s'hydrater", "Connaître les repères d'hydratation.", "hydration", {
    cooldownDays: 14,
  }),
  mission(
    "physical-activity",
    "lifestyle",
    "Bouger au quotidien",
    "Découvrir les repères d'activité physique de l'OMS.",
    "physical-activity",
    { cooldownDays: 14 },
  ),
  mission(
    "sleep-hygiene",
    "lifestyle",
    "Prendre soin de votre sommeil",
    "Adopter des habitudes qui favorisent le sommeil.",
    "sleep-hygiene",
    { cooldownDays: 14 },
  ),
  mission(
    "balanced-nutrition",
    "lifestyle",
    "Une alimentation équilibrée",
    "Découvrir des repères simples, sans culpabilité.",
    "balanced-nutrition",
    { topic: "nutrition_weight" },
  ),

  // ---------------------------------------------------------------- Reproductive health
  mission(
    "contraception",
    "reproductive_health",
    "Les méthodes de contraception",
    "Connaître les grandes familles de contraception et la contraception d'urgence.",
    "contraception-overview",
    { topic: "contraception", ageRanges: ["13-17", ...ADULT.filter((age) => age !== "55+")] },
  ),
  mission(
    "fertility-education",
    "reproductive_health",
    "Comprendre la fertilité",
    "Savoir comment évolue la fertilité et quand consulter.",
    "fertility-basics",
    { stages: ["fertility", "reproductive"], topic: "fertility" },
  ),
  mission(
    "preconception",
    "reproductive_health",
    "Préparer une grossesse",
    "Connaître les étapes utiles avant une grossesse, dont l'acide folique.",
    "preconception",
    { stages: ["fertility"], topic: "fertility" },
  ),
  mission(
    "pregnancy-education",
    "reproductive_health",
    "Comment se passe le suivi d'une grossesse",
    "Découvrir le suivi prénatal avant un projet de grossesse.",
    "prenatal-exams",
    { stages: ["fertility"], topic: "pregnancy" },
  ),
  mission(
    "menopause-education",
    "reproductive_health",
    "La ménopause en quelques mots",
    "Distinguer périménopause, ménopause et post-ménopause.",
    "menopause-basics",
  ),

  // ---------------------------------------------------------------- Pregnancy
  mission(
    "pregnancy-changes",
    "pregnancy",
    "Les changements du corps pendant la grossesse",
    "Comprendre les changements physiologiques de la grossesse.",
    "pregnancy-changes",
    { stages: ["pregnancy"], topic: "pregnancy" },
  ),
  mission(
    "fetal-development",
    "pregnancy",
    "Découvrir le développement du bébé",
    "Comprendre l'âge gestationnel, l'âge embryonnaire et les grandes étapes du développement.",
    "fetal-development",
    { stages: ["pregnancy"], topic: "pregnancy", cooldownDays: 21, completion: read(40) },
  ),
  mission(
    "prenatal-exams",
    "pregnancy",
    "Les examens prénataux",
    "Savoir à quoi servent les consultations, échographies et examens proposés.",
    "prenatal-exams",
    { stages: ["pregnancy"], topic: "pregnancy", completion: read(40) },
  ),
  mission(
    "pregnancy-warning-signs",
    "pregnancy",
    "Les signes d'alerte de la grossesse",
    "Savoir quels signes imposent d'appeler la maternité sans attendre.",
    "pregnancy-warning-signs",
    {
      stages: ["pregnancy"],
      topic: "pregnancy",
      cooldownDays: 45,
      completion: quiz([
        {
          id: "q1",
          question: "Votre bébé bouge moins que d'habitude. Que faire ?",
          choices: ["Attendre le lendemain", "Appeler la maternité sans attendre"],
          correctIndex: 1,
          explanation: "Un changement des mouvements du bébé doit faire appeler la maternité immédiatement.",
        },
        {
          id: "q2",
          question: "Un saignement pendant la grossesse…",
          choices: ["doit toujours être signalé rapidement", "est toujours normal"],
          correctIndex: 0,
          explanation: "Tout saignement pendant la grossesse doit être signalé rapidement.",
        },
      ]),
    },
  ),
  mission(
    "childbirth-preparation",
    "pregnancy",
    "Se préparer à l'accouchement",
    "Connaître la préparation à la naissance et les repères pour partir à la maternité.",
    "childbirth-preparation",
    { stages: ["pregnancy"], topic: "pregnancy" },
  ),
  mission(
    "breastfeeding-information",
    "pregnancy",
    "S'informer sur l'alimentation du bébé",
    "Découvrir les options pour nourrir son bébé, pour décider librement.",
    "breastfeeding-information",
    { stages: ["pregnancy"], topic: "pregnancy" },
  ),
  mission(
    "postpartum-preparation",
    "pregnancy",
    "Préparer l'après-naissance",
    "Anticiper l'organisation et les signes d'alerte du post-partum.",
    "postpartum-preparation",
    { stages: ["pregnancy"], topic: "pregnancy" },
  ),

  // ---------------------------------------------------------------- Postpartum
  mission(
    "postpartum-recovery",
    "postpartum",
    "La récupération après l'accouchement",
    "Comprendre la récupération physique, les lochies et la visite postnatale.",
    "postpartum-recovery",
    { stages: ["postpartum"], completion: read(40) },
  ),
  mission(
    "pelvic-floor",
    "postpartum",
    "La rééducation du périnée",
    "Comprendre le rôle du périnée et l'intérêt de la rééducation.",
    "pelvic-floor",
    { stages: ["postpartum"] },
  ),
  mission(
    "postpartum-mood",
    "postpartum",
    "Prendre soin de votre moral",
    "Prendre un moment pour vous. Vos notes restent privées.",
    "postpartum-emotions",
    {
      stages: ["postpartum"],
      topic: "mental_health",
      cooldownDays: 2,
      completion: action("J'ai pris un moment pour faire le point sur mon moral."),
    },
  ),
  mission(
    "baby-blues-ppd",
    "postpartum",
    "Baby blues et dépression du post-partum",
    "Distinguer le baby blues de la dépression du post-partum et savoir où trouver de l'aide.",
    "baby-blues-ppd",
    { stages: ["postpartum"], topic: "mental_health", completion: read(40) },
  ),
  mission(
    "infant-feeding",
    "postpartum",
    "Nourrir son bébé",
    "Trouver du soutien, que vous allaitiez, donniez le biberon ou les deux.",
    "infant-feeding",
    { stages: ["postpartum"] },
  ),
  mission(
    "postpartum-warning-signs",
    "postpartum",
    "Les signes d'alerte après l'accouchement",
    "Savoir reconnaître les complications qui imposent d'appeler les urgences.",
    "postpartum-warning-signs",
    {
      stages: ["postpartum"],
      cooldownDays: 45,
      completion: quiz([
        {
          id: "q1",
          question: "Une protection remplie en moins d'une heure, plusieurs semaines après l'accouchement :",
          choices: ["c'est normal", "il faut appeler les urgences"],
          correctIndex: 1,
          explanation: "Un saignement aussi abondant est un signe d'alerte : appelez les urgences.",
        },
        {
          id: "q2",
          question: "Des idées de vous faire du mal après la naissance :",
          choices: ["il faut demander de l'aide immédiatement", "il faut attendre que ça passe"],
          correctIndex: 0,
          explanation: "C'est une urgence : appelez immédiatement les secours. Vous n'êtes pas seule.",
        },
      ]),
    },
  ),

  // ---------------------------------------------------------------- Perimenopause
  mission(
    "perimenopause-hormones",
    "perimenopause",
    "Comprendre les changements hormonaux",
    "Comprendre ce qui se passe pendant la périménopause.",
    "perimenopause-hormones",
    { stages: ["perimenopause"] },
  ),
  mission(
    "track-menstrual-irregularity",
    "perimenopause",
    "Suivre l'irrégularité de vos règles",
    "Noter vos règles pour en parler avec votre médecin. Les dates restent sur votre téléphone.",
    "menstrual-transition",
    {
      stages: ["perimenopause"],
      cooldownDays: 21,
      completion: action("J'ai mis à jour mon suivi des règles, ou j'ai choisi de ne pas le faire."),
    },
  ),
  mission(
    "record-hot-flashes",
    "perimenopause",
    "Noter vos bouffées de chaleur",
    "Garder une trace pour en parler en consultation. Vos notes restent privées.",
    "hot-flashes",
    {
      stages: ["perimenopause", "menopause"],
      cooldownDays: 7,
      completion: action("J'ai noté mes bouffées de chaleur dans mon journal."),
    },
  ),
  mission(
    "sleep-management",
    "perimenopause",
    "Mieux dormir pendant la transition",
    "Découvrir des stratégies pour un sommeil plus réparateur.",
    "menopause-sleep",
    { stages: ["perimenopause", "menopause"] },
  ),
  mission(
    "perimenopause-treatments",
    "perimenopause",
    "Les options de prise en charge",
    "Connaître les options existantes, à discuter avec un médecin.",
    "menopause-treatments",
    { stages: ["perimenopause"], completion: read(40) },
  ),

  // ---------------------------------------------------------------- Menopause
  mission(
    "bone-health",
    "menopause",
    "Prendre soin de vos os",
    "Comprendre la santé osseuse après la ménopause.",
    "bone-health",
    {
      stages: ["perimenopause", "menopause"],
      completion: quiz([
        {
          id: "q1",
          question: "Quelle activité aide à protéger les os ?",
          choices: ["La marche et le renforcement musculaire", "Le repos complet"],
          correctIndex: 0,
          explanation: "Les activités en charge et le renforcement musculaire stimulent les os.",
        },
        {
          id: "q2",
          question: "Qui décide d'une ostéodensitométrie ?",
          choices: ["Votre médecin, selon vos facteurs de risque", "Personne, elle est inutile"],
          correctIndex: 0,
          explanation: "Elle est proposée selon vos facteurs de risque.",
        },
      ]),
    },
  ),
  mission(
    "cardiovascular-prevention",
    "menopause",
    "Protéger votre cœur",
    "Découvrir la prévention cardiovasculaire après la ménopause.",
    "cardiovascular-prevention",
    { stages: ["perimenopause", "menopause"] },
  ),
  mission(
    "track-genitourinary-symptoms",
    "menopause",
    "Noter vos symptômes génito-urinaires",
    "Garder une trace pour en parler, sans tabou. Vos notes restent privées.",
    "genitourinary-symptoms",
    { stages: ["menopause"], cooldownDays: 14, completion: action("J'ai complété mon journal de la ménopause.") },
  ),
  mission(
    "sexual-wellness",
    "menopause",
    "Vie intime et ménopause",
    "Découvrir des ressources sur la vie intime, si vous le souhaitez.",
    "sexual-wellness-menopause",
    { stages: ["menopause"], topic: "sexuality" },
  ),
  mission(
    "menopause-treatments",
    "menopause",
    "Les options de traitement de la ménopause",
    "Connaître les options existantes et pourquoi elles se décident en consultation.",
    "menopause-treatments",
    { stages: ["menopause"], completion: read(40) },
  ),
  mission(
    "menopause-consultation",
    "menopause",
    "Préparer une consultation",
    "Préparer votre résumé et vos questions pour votre gynécologue.",
    "menopause-consultation",
    {
      stages: ["perimenopause", "menopause"],
      completion: action("J'ai préparé mes questions ou mon résumé pour ma consultation."),
    },
  ),
];

export const MISSIONS_BY_SLUG: ReadonlyMap<string, Mission> = new Map(MISSIONS.map((entry) => [entry.slug, entry]));
