import type { CycleSettings } from "@/src/state/cycle-context";
import type { CareMode } from "@/src/types/content";
import type { SymptomEntry } from "@/src/types/patient";
import { isEarlyPostpartum } from "@/src/lib/measurement-alerts";
import { LANGUAGE } from "@/src/i18n/core";
import { SYMPTOM_TEXTS } from "@/src/i18n/texts/symptoms-data";
import { tSymptoms as t } from "@/src/i18n/texts/symptoms";

export type SymptomCategory =
  | "Général"
  | "Douleur"
  | "Saignements"
  | "Digestif"
  | "Urinaire"
  | "Intime"
  | "Grossesse"
  | "Post-partum"
  | "PMA"
  | "Émotionnel";

/** The follow-up mode, or the 6 weeks after a birth (which have their own warning signs). */
export type SymptomContext = CareMode | "postpartum";

export type SymptomDefinition = {
  id: string;
  label: string;
  category: SymptomCategory;
  modes: SymptomContext[];
  trimesters?: (1 | 2 | 3)[];
  pmaStages?: (1 | 2 | 3 | 4 | 5 | 6)[];
  baseLevel?: SymptomEntry["alertLevel"];
  contactAt?: number;
  urgentAt?: number;
  guidance: string;
};

const ALL_MODES: SymptomContext[] = ["cycle", "pregnancy", "pma", "postpartum"];
/** Signs that have a stricter version of their own after a birth. */
const EXCEPT_POSTPARTUM: SymptomContext[] = ["cycle", "pregnancy", "pma"];

export const SYMPTOM_CATALOG: SymptomDefinition[] = [
  {
    id: "fatigue",
    label: "Fatigue inhabituelle",
    category: "Général",
    modes: ALL_MODES,
    contactAt: 8,
    guidance: "Notez le début, le retentissement sur vos activités et les symptômes associés.",
  },
  {
    id: "fever",
    label: "Fièvre ≥ 38 °C",
    category: "Général",
    modes: EXCEPT_POSTPARTUM,
    baseLevel: "contact",
    urgentAt: 8,
    guidance: "Une fièvre nécessite un avis, particulièrement pendant une grossesse ou après un geste de PMA.",
  },
  {
    id: "dizziness",
    label: "Vertiges ou malaise",
    category: "Général",
    modes: ALL_MODES,
    baseLevel: "contact",
    urgentAt: 7,
    guidance:
      "Allongez-vous en sécurité. Un malaise intense, une perte de connaissance ou un saignement associé est une urgence.",
  },
  {
    id: "breathlessness",
    label: "Essoufflement inhabituel",
    category: "Général",
    modes: EXCEPT_POSTPARTUM,
    baseLevel: "contact",
    urgentAt: 6,
    guidance:
      "S’il persiste au repos, apparaît brutalement ou s’accompagne de douleur thoracique, demandez une aide urgente.",
  },
  {
    id: "chest-pain",
    label: "Douleur dans la poitrine",
    category: "Douleur",
    modes: ALL_MODES,
    baseLevel: "urgent",
    guidance: "Une douleur thoracique nécessite une évaluation médicale immédiate.",
  },
  {
    id: "calf",
    label: "Mollet gonflé, dur ou douloureux",
    category: "Douleur",
    modes: ALL_MODES,
    baseLevel: "urgent",
    guidance: "Ce signe peut évoquer une phlébite et nécessite une évaluation urgente.",
  },
  {
    id: "headache",
    label: "Maux de tête",
    category: "Douleur",
    modes: ["cycle", "pma", "pregnancy"],
    trimesters: [1],
    contactAt: 7,
    guidance: "Précisez si la douleur est nouvelle, persistante ou accompagnée de troubles visuels.",
  },
  {
    id: "emotional",
    label: "Anxiété, tristesse ou détresse",
    category: "Émotionnel",
    modes: EXCEPT_POSTPARTUM,
    contactAt: 7,
    guidance:
      "Votre santé psychique fait partie du suivi. En cas d’idées suicidaires ou de danger immédiat, appelez immédiatement les urgences.",
  },

  {
    id: "cycle-cramps",
    label: "Crampes menstruelles",
    category: "Douleur",
    modes: ["cycle"],
    contactAt: 7,
    guidance: "Notez leur lien avec les règles, leur durée et l’efficacité des mesures habituelles.",
  },
  {
    id: "cycle-pelvic",
    label: "Douleur pelvienne",
    category: "Douleur",
    modes: ["cycle"],
    contactAt: 6,
    urgentAt: 9,
    guidance:
      "Une douleur brutale, intense, unilatérale, avec malaise ou possibilité de grossesse doit être évaluée rapidement.",
  },
  {
    id: "cycle-heavy-bleeding",
    label: "Règles très abondantes",
    category: "Saignements",
    modes: ["cycle"],
    baseLevel: "contact",
    urgentAt: 8,
    guidance: "Précisez le nombre de protections, les caillots et tout vertige, pâleur ou essoufflement.",
  },
  {
    id: "cycle-between-bleeding",
    label: "Saignement entre les règles",
    category: "Saignements",
    modes: ["cycle"],
    baseLevel: "contact",
    urgentAt: 8,
    guidance: "Un saignement inhabituel mérite un bilan, notamment s’il se répète ou survient après un rapport.",
  },
  {
    id: "cycle-irregular",
    label: "Règles absentes ou irrégulières",
    category: "Saignements",
    modes: ["cycle"],
    contactAt: 7,
    guidance: "Notez les dates et réalisez un test de grossesse si cette possibilité existe.",
  },
  {
    id: "cycle-discharge",
    label: "Pertes vaginales inhabituelles",
    category: "Intime",
    modes: ["cycle"],
    baseLevel: "contact",
    guidance: "Précisez couleur, odeur, quantité, démangeaisons, douleur ou fièvre associée.",
  },
  {
    id: "cycle-itching",
    label: "Démangeaisons ou brûlures",
    category: "Intime",
    modes: ["cycle"],
    contactAt: 6,
    guidance: "Évitez l’automédication si le symptôme est nouveau, persistant ou récidivant.",
  },
  {
    id: "cycle-dyspareunia",
    label: "Douleur pendant les rapports",
    category: "Intime",
    modes: ["cycle"],
    contactAt: 6,
    guidance: "Notez si la douleur est superficielle ou profonde et depuis quand elle existe.",
  },
  {
    id: "cycle-urinary",
    label: "Brûlures urinaires",
    category: "Urinaire",
    modes: ["cycle"],
    baseLevel: "contact",
    urgentAt: 8,
    guidance: "Consultez rapidement si fièvre, douleur du dos, sang dans les urines ou aggravation.",
  },

  {
    id: "pma-injection",
    label: "Réaction au point d’injection",
    category: "PMA",
    modes: ["pma"],
    pmaStages: [2, 3],
    contactAt: 7,
    guidance: "Notez rougeur, gonflement et évolution. Contactez le centre si la réaction s’étend ou vous inquiète.",
  },
  {
    id: "pma-pelvic",
    label: "Douleur ou gêne pelvienne",
    category: "PMA",
    modes: ["pma"],
    contactAt: 6,
    urgentAt: 8,
    guidance:
      "Notez le côté, l’évolution et le lien avec le protocole. Une douleur brutale ou croissante doit être évaluée rapidement.",
  },
  {
    id: "pma-emotional",
    label: "Charge émotionnelle du parcours",
    category: "PMA",
    modes: ["pma"],
    contactAt: 7,
    guidance: "Parlez-en à l’équipe : un soutien psychologique peut faire partie intégrante du parcours de PMA.",
  },
  {
    id: "pma-bloating",
    label: "Ballonnements ou pesanteur pelvienne",
    category: "PMA",
    modes: ["pma"],
    pmaStages: [3, 4, 5, 6],
    contactAt: 7,
    guidance: "Surveillez l’évolution et suivez les consignes de votre centre de PMA.",
  },
  {
    id: "pma-swelling",
    label: "Ventre rapidement gonflé",
    category: "PMA",
    modes: ["pma"],
    pmaStages: [3, 4, 5, 6],
    baseLevel: "contact",
    urgentAt: 7,
    guidance:
      "Ce signe peut faire partie d’une hyperstimulation ovarienne. Contactez votre centre sans attendre s’il progresse.",
  },
  {
    id: "pma-weight",
    label: "Prise de poids rapide",
    category: "PMA",
    modes: ["pma"],
    pmaStages: [3, 4, 5, 6],
    baseLevel: "contact",
    urgentAt: 8,
    guidance:
      "Notez le poids et le délai. Une hausse rapide avec ventre gonflé ou gêne respiratoire nécessite un avis rapide.",
  },
  {
    id: "pma-urine",
    label: "Urines nettement diminuées ou foncées",
    category: "Urinaire",
    modes: ["pma"],
    pmaStages: [3, 4, 5, 6],
    baseLevel: "urgent",
    guidance:
      "Contactez immédiatement le centre de PMA ou les urgences : cela peut être un signe d’hyperstimulation sévère.",
  },
  {
    id: "pma-abdominal-pain",
    label: "Douleur abdominale après traitement ou ponction",
    category: "Douleur",
    modes: ["pma"],
    pmaStages: [4, 5, 6],
    baseLevel: "contact",
    urgentAt: 7,
    guidance:
      "Une douleur forte, croissante, non soulagée ou associée à vomissements, fièvre ou malaise exige un avis urgent.",
  },
  {
    id: "pma-vomiting",
    label: "Nausées ou vomissements importants",
    category: "Digestif",
    modes: ["pma"],
    pmaStages: [3, 4, 5, 6],
    baseLevel: "contact",
    urgentAt: 8,
    guidance:
      "Si vous ne gardez plus les liquides ou si les vomissements s’associent à un ventre gonflé, contactez rapidement le centre.",
  },
  {
    id: "pma-bleeding",
    label: "Saignement vaginal",
    category: "Saignements",
    modes: ["pma"],
    baseLevel: "contact",
    urgentAt: 8,
    guidance:
      "Suivez les consignes reçues après le geste. Un saignement abondant, une douleur forte ou un malaise est urgent.",
  },

  {
    id: "preg-t1-nausea",
    label: "Nausées",
    category: "Digestif",
    modes: ["pregnancy"],
    trimesters: [1],
    contactAt: 8,
    guidance: "Notez les aliments et boissons tolérés et l’impact sur votre quotidien.",
  },
  {
    id: "preg-t1-vomiting",
    label: "Vomissements répétés",
    category: "Digestif",
    modes: ["pregnancy"],
    trimesters: [1],
    baseLevel: "contact",
    urgentAt: 8,
    guidance:
      "Consultez rapidement si vous ne gardez plus les liquides, urinez peu, perdez du poids ou vous sentez très faible.",
  },
  {
    id: "preg-t1-breast",
    label: "Tension mammaire",
    category: "Grossesse",
    modes: ["pregnancy"],
    trimesters: [1],
    contactAt: 8,
    guidance: "Fréquente au premier trimestre ; notez toute masse, rougeur ou fièvre associée.",
  },
  {
    id: "preg-t1-cramps",
    label: "Tiraillements du bas-ventre",
    category: "Douleur",
    modes: ["pregnancy"],
    trimesters: [1],
    contactAt: 6,
    urgentAt: 8,
    guidance: "Une douleur forte, persistante, unilatérale ou associée à un saignement doit être évaluée sans délai.",
  },
  {
    id: "preg-t1-bleeding",
    label: "Saignement vaginal",
    category: "Saignements",
    modes: ["pregnancy"],
    trimesters: [1],
    baseLevel: "contact",
    urgentAt: 7,
    guidance:
      "Tout saignement au premier trimestre nécessite un avis dans un délai court ; urgence s’il est abondant ou associé à douleur, fièvre ou malaise.",
  },
  {
    id: "preg-t1-one-sided",
    label: "Douleur d’un seul côté",
    category: "Douleur",
    modes: ["pregnancy"],
    trimesters: [1],
    baseLevel: "urgent",
    guidance: "Une grossesse extra-utérine doit être exclue, surtout avec saignement, douleur d’épaule ou malaise.",
  },
  {
    id: "preg-t1-shoulder",
    label: "Douleur au bout de l’épaule",
    category: "Douleur",
    modes: ["pregnancy"],
    trimesters: [1],
    baseLevel: "urgent",
    guidance: "Ce signe associé à une grossesse possible nécessite un avis médical urgent.",
  },

  {
    id: "preg-urinary",
    label: "Brûlures urinaires ou envies fréquentes douloureuses",
    category: "Urinaire",
    modes: ["pregnancy"],
    baseLevel: "contact",
    urgentAt: 8,
    guidance:
      "Une infection urinaire pendant la grossesse doit être traitée rapidement. Fièvre, frissons ou douleur dans le dos : consultez en urgence (risque de pyélonéphrite).",
  },
  {
    id: "preg-itching",
    label: "Démangeaisons intenses (paumes, plantes des pieds)",
    category: "Grossesse",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    baseLevel: "contact",
    guidance:
      "Des démangeaisons intenses sans éruption, surtout la nuit et sur les paumes ou les pieds, doivent faire rechercher une cholestase gravidique. Signalez-les rapidement à la maternité.",
  },
  {
    id: "preg-reflux",
    label: "Reflux ou brûlures d’estomac",
    category: "Digestif",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    contactAt: 8,
    guidance:
      "Notez les circonstances. Une douleur forte sous les côtes qui persiste n’est pas un simple reflux et doit être évaluée.",
  },
  {
    id: "preg-constipation",
    label: "Constipation",
    category: "Digestif",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    contactAt: 8,
    guidance: "Notez la durée et les douleurs associées ; demandez conseil avant de prendre un traitement.",
  },
  {
    id: "preg-ligament",
    label: "Tiraillements ligamentaires",
    category: "Douleur",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    contactAt: 7,
    urgentAt: 8,
    guidance:
      "Une douleur brève liée aux mouvements peut être fréquente ; consultez si elle devient forte, persistante ou s’accompagne d’autres signes.",
  },
  {
    id: "preg-sudden-pain",
    label: "Douleur abdominale brutale ou ventre dur en permanence",
    category: "Douleur",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    baseLevel: "urgent",
    guidance:
      "Allez immédiatement à la maternité, même sans saignement : une douleur brutale et continue, avec un ventre qui reste dur, peut révéler un décollement du placenta (hématome rétroplacentaire).",
  },
  {
    id: "preg-leg-heaviness",
    label: "Jambes lourdes ou chevilles progressivement gonflées",
    category: "Grossesse",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    contactAt: 7,
    guidance:
      "Signalez l’évolution au suivi. Un seul mollet gonflé et douloureux ou un gonflement soudain nécessite un avis urgent.",
  },
  {
    id: "preg-back",
    label: "Douleur lombaire",
    category: "Douleur",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    contactAt: 7,
    urgentAt: 9,
    guidance:
      "Consultez si elle est intense, rythmée, associée à fièvre, contractions, saignement ou perte de liquide.",
  },
  {
    id: "preg-headache",
    label: "Mal de tête sévère ou persistant",
    category: "Douleur",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    baseLevel: "urgent",
    guidance:
      "Après 20 semaines, ce signe peut nécessiter une recherche de pré-éclampsie, surtout avec troubles visuels ou œdèmes.",
  },
  {
    id: "preg-vision",
    label: "Vision trouble, points lumineux",
    category: "Grossesse",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    baseLevel: "urgent",
    guidance: "Contactez immédiatement la maternité : ce signe peut être associé à une pré-éclampsie.",
  },
  {
    id: "preg-edema",
    label: "Gonflement soudain visage, mains ou pieds",
    category: "Grossesse",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    baseLevel: "urgent",
    guidance:
      "Un gonflement rapide, surtout avec prise de poids, céphalée ou trouble visuel, doit être évalué immédiatement.",
  },
  {
    id: "preg-rib-pain",
    label: "Douleur forte sous les côtes",
    category: "Douleur",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    baseLevel: "urgent",
    guidance: "Cette douleur peut être un signe de pré-éclampsie et nécessite un avis immédiat.",
  },
  {
    id: "preg-late-bleeding",
    label: "Saignement vaginal",
    category: "Saignements",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    baseLevel: "urgent",
    guidance: "Tout saignement au deuxième ou troisième trimestre nécessite une évaluation immédiate à la maternité.",
  },
  {
    id: "preg-fluid",
    label: "Perte de liquide",
    category: "Grossesse",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    baseLevel: "urgent",
    guidance: "Notez l’heure, la couleur et la quantité, puis contactez immédiatement la maternité.",
  },
  {
    id: "preg-contractions",
    label: "Contractions régulières ou douloureuses",
    category: "Grossesse",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    baseLevel: "contact",
    urgentAt: 6,
    guidance: "Avant 37 semaines ou si elles persistent au repos, contactez immédiatement la maternité.",
  },
  {
    id: "preg-movements",
    label: "Bébé bouge moins ou différemment",
    category: "Grossesse",
    modes: ["pregnancy"],
    trimesters: [2, 3],
    baseLevel: "urgent",
    guidance:
      "Contactez immédiatement la maternité et n’attendez pas le lendemain. Ne vous fiez pas à un doppler domestique.",
  },

  // The 6 weeks after a birth: pre-eclampsia, bleeding, infection, clots and mental health.
  {
    id: "pp-bleeding",
    label: "Saignement abondant (une protection remplie en 1 heure ou moins, gros caillots)",
    category: "Saignements",
    modes: ["postpartum"],
    baseLevel: "urgent",
    guidance:
      "Une hémorragie peut survenir jusqu’à 6 semaines après l’accouchement. Appelez les urgences, surtout avec vertiges, pâleur ou cœur qui bat vite.",
  },
  {
    id: "pp-lochia",
    label: "Pertes malodorantes ou saignements qui augmentent à nouveau",
    category: "Saignements",
    modes: ["postpartum"],
    baseLevel: "contact",
    urgentAt: 8,
    guidance:
      "Les pertes diminuent normalement au fil des semaines. Une mauvaise odeur, une reprise des saignements ou une douleur du bas-ventre doivent faire rechercher une infection ou une rétention.",
  },
  {
    id: "pp-fever",
    label: "Fièvre ≥ 38 °C ou frissons",
    category: "Général",
    modes: ["postpartum"],
    baseLevel: "urgent",
    guidance:
      "Après un accouchement, une fièvre doit être évaluée le jour même : utérus, cicatrice, sein ou urines peuvent être infectés, et l’état peut s’aggraver vite.",
  },
  {
    id: "pp-headache",
    label: "Mal de tête sévère ou persistant",
    category: "Douleur",
    modes: ["postpartum"],
    baseLevel: "urgent",
    guidance:
      "Une pré-éclampsie peut apparaître après la naissance, même si la tension était normale avant. Mesurez votre tension si possible. Après une péridurale, signalez une douleur plus forte en position debout.",
  },
  {
    id: "pp-vision",
    label: "Vision trouble, points lumineux",
    category: "Post-partum",
    modes: ["postpartum"],
    baseLevel: "urgent",
    guidance:
      "Contactez immédiatement la maternité ou les urgences : ce signe peut être associé à une pré-éclampsie du post-partum.",
  },
  {
    id: "pp-rib-pain",
    label: "Douleur forte sous les côtes ou au creux de l’estomac",
    category: "Douleur",
    modes: ["postpartum"],
    baseLevel: "urgent",
    guidance: "Cette douleur peut être un signe de pré-éclampsie après l’accouchement et nécessite un avis immédiat.",
  },
  {
    id: "pp-edema",
    label: "Gonflement soudain du visage ou des mains",
    category: "Post-partum",
    modes: ["postpartum"],
    baseLevel: "urgent",
    guidance:
      "Des jambes gonflées sont fréquentes les premiers jours. Un gonflement soudain du visage ou des mains doit être évalué immédiatement, tension comprise.",
  },
  {
    id: "pp-breathlessness",
    label: "Essoufflement inhabituel",
    category: "Général",
    modes: ["postpartum"],
    baseLevel: "urgent",
    guidance:
      "Le risque de caillot dans les poumons est plus élevé après un accouchement, surtout après une césarienne. Demandez une aide urgente.",
  },
  {
    id: "pp-abdominal-pain",
    label: "Douleur du bas-ventre",
    category: "Douleur",
    modes: ["postpartum"],
    contactAt: 6,
    urgentAt: 8,
    guidance:
      "Des contractions brèves, surtout pendant l’allaitement, sont fréquentes les premiers jours. Une douleur forte, continue ou qui augmente doit être évaluée.",
  },
  {
    id: "pp-wound",
    label: "Cicatrice (césarienne, périnée) rouge, qui coule, s’ouvre ou fait plus mal",
    category: "Post-partum",
    modes: ["postpartum"],
    baseLevel: "contact",
    urgentAt: 8,
    guidance:
      "Montrez la cicatrice à votre sage-femme ou à votre médecin sans attendre la prochaine visite. Avec fièvre ou douleur forte, consultez en urgence.",
  },
  {
    id: "pp-breast",
    label: "Sein rouge, chaud ou très douloureux",
    category: "Post-partum",
    modes: ["postpartum"],
    baseLevel: "contact",
    urgentAt: 8,
    guidance:
      "Contactez votre sage-femme ou votre médecin dans la journée si cela persiste. Avec fièvre ou boule douloureuse, il faut rechercher une infection ou un abcès.",
  },
  {
    id: "pp-urinary",
    label: "Brûlures urinaires",
    category: "Urinaire",
    modes: ["postpartum"],
    baseLevel: "contact",
    urgentAt: 8,
    guidance:
      "Une infection urinaire est fréquente après un accouchement, surtout après une sonde. Fièvre, frissons ou douleur du dos : consultez en urgence.",
  },
  {
    id: "pp-retention",
    label: "Impossibilité d’uriner",
    category: "Urinaire",
    modes: ["postpartum"],
    baseLevel: "urgent",
    guidance:
      "Ne pas réussir à uriner pendant plusieurs heures après l’accouchement ou le retrait d’une sonde nécessite un avis immédiat pour protéger la vessie.",
  },
  {
    id: "pp-leaks",
    label: "Fuites d’urine, de gaz ou de selles",
    category: "Urinaire",
    modes: ["postpartum"],
    baseLevel: "contact",
    guidance:
      "C’est fréquent et cela se soigne. Parlez-en à la visite postnatale. Des fuites de selles, ou une perte de sensibilité, doivent être signalées sans attendre cette visite.",
  },
  {
    id: "pp-mood",
    label: "Tristesse, pleurs ou angoisse",
    category: "Émotionnel",
    modes: ["postpartum"],
    contactAt: 5,
    urgentAt: 9,
    guidance:
      "Le « baby blues » passe en quelques jours. Si cela dure plus de deux semaines ou vous empêche de dormir, de manger ou de vous occuper de vous, parlez-en : la dépression du post-partum se soigne bien.",
  },
  {
    id: "pp-self-harm",
    label: "Idées de me faire du mal ou de faire du mal à mon bébé",
    category: "Émotionnel",
    modes: ["postpartum"],
    baseLevel: "urgent",
    guidance:
      "Vous n’êtes pas seule et cela se soigne. Appelez les urgences maintenant et demandez à une personne de confiance de rester avec vous et le bébé.",
  },
  {
    id: "pp-confusion",
    label: "Confusion, agitation extrême, voix ou idées étranges",
    category: "Émotionnel",
    modes: ["postpartum"],
    baseLevel: "urgent",
    guidance:
      "Ces signes, qui peuvent débuter brutalement dans les premières semaines, nécessitent une aide médicale immédiate. Ne restez pas seule avec le bébé.",
  },
];

/** Label and guidance in the interface language (French is the reviewed source). */
function localized(symptom: SymptomDefinition): SymptomDefinition {
  if (LANGUAGE === "fr") return symptom;
  const entry = SYMPTOM_TEXTS[LANGUAGE][symptom.id];
  return entry ? { ...symptom, label: entry[0], guidance: entry[1] } : symptom;
}

/**
 * French name of a symptom saved in any language: entries keep the words shown
 * that day, but the report for the doctor is in French.
 */
export function frenchSymptomLabel(label: string): string {
  for (const texts of Object.values(SYMPTOM_TEXTS))
    for (const [id, entry] of Object.entries(texts))
      if (entry[0] === label) return SYMPTOM_CATALOG.find((symptom) => symptom.id === id)?.label ?? label;
  return label;
}

/** Category name in the interface language. */
export function symptomCategoryLabel(category: SymptomCategory): string {
  return t(`cat_${category}`);
}

export function symptomContext(settings: CycleSettings, today = new Date()): SymptomContext {
  if (settings.careMode === "pregnancy") return "pregnancy";
  return isEarlyPostpartum(settings.deliveredAt, today) ? "postpartum" : settings.careMode;
}

export function symptomsForSettings(settings: CycleSettings, today = new Date()): SymptomDefinition[] {
  const context = symptomContext(settings, today);
  return SYMPTOM_CATALOG.map(localized).filter((symptom) => {
    if (!symptom.modes.includes(context)) return false;
    // While the pregnancy is not dated, every trimester's warning signs are offered.
    if (
      settings.careMode === "pregnancy" &&
      settings.pregnancyLastPeriodStart &&
      symptom.trimesters &&
      !symptom.trimesters.includes(settings.pregnancyTrimester)
    )
      return false;
    if (context === "pma" && symptom.pmaStages && !symptom.pmaStages.includes(settings.pmaStage)) return false;
    return true;
  });
}

export function symptomAlertLevel(symptom: SymptomDefinition, severity: number): SymptomEntry["alertLevel"] {
  if (symptom.baseLevel === "urgent" || (symptom.urgentAt && severity >= symptom.urgentAt)) return "urgent";
  if (symptom.baseLevel === "contact" || (symptom.contactAt && severity >= symptom.contactAt) || severity >= 9)
    return "contact";
  return "none";
}

const LEVEL_RANK: Record<SymptomEntry["alertLevel"], number> = { none: 0, contact: 1, urgent: 2 };

export type RatedSymptom = {
  symptom: SymptomDefinition;
  /** 1 to 10; undefined until the patient rates it: only the sign's own level then counts. */
  severity?: number;
};

/** Every sign counts with its own intensity: a severe associated sign weighs as much as the main one. */
export function combinedSymptomAssessment(rated: RatedSymptom[]): {
  level: SymptomEntry["alertLevel"];
  reasons: string[];
  /** The sign that calls for the most attention: its guidance is the one to show. */
  lead?: SymptomDefinition;
} {
  const symptoms = rated.map((item) => item.symptom);
  let lead = symptoms[0];
  let leadLevel: SymptomEntry["alertLevel"] = "none";
  let level: SymptomEntry["alertLevel"] = "none";
  const reasons: string[] = [];
  const ids = new Set(symptoms.map((item) => item.id));
  const elevate = (next: SymptomEntry["alertLevel"], reason: string) => {
    if (LEVEL_RANK[next] > LEVEL_RANK[level]) level = next;
    if (!reasons.includes(reason)) reasons.push(reason);
  };

  rated.forEach(({ symptom, severity }) => {
    const individual = symptomAlertLevel(symptom, severity ?? 0);
    if (LEVEL_RANK[individual] > LEVEL_RANK[leadLevel]) {
      lead = symptom;
      leadLevel = individual;
    }
    if (individual !== "none") elevate(individual, t("reasonOwn", { label: symptom.label }));
  });

  if (ids.has("chest-pain") && ids.has("breathlessness")) elevate("urgent", t("reasonChestBreath"));
  if (ids.has("calf") && (ids.has("breathlessness") || ids.has("chest-pain"))) elevate("urgent", t("reasonCalf"));
  if (ids.has("dizziness") && symptoms.some((item) => item.category === "Saignements"))
    elevate("urgent", t("reasonBleedDizzy"));
  if (
    ids.has("preg-t1-bleeding") &&
    ["preg-t1-one-sided", "preg-t1-shoulder", "preg-t1-cramps", "dizziness", "fever"].some((id) => ids.has(id))
  )
    elevate("urgent", t("reasonT1Bleeding"));
  if (ids.has("cycle-pelvic") && ["fever", "cycle-discharge", "cycle-dyspareunia"].some((id) => ids.has(id)))
    elevate("contact", t("reasonPelvicInfection"));
  if (ids.has("cycle-urinary") && (ids.has("fever") || ids.has("cycle-pelvic"))) elevate("urgent", t("reasonUrinary"));
  if (ids.has("preg-urinary") && (ids.has("fever") || ids.has("preg-back"))) elevate("urgent", t("reasonPregUrinary"));

  const ohssIds = ["pma-swelling", "pma-weight", "pma-urine", "pma-abdominal-pain", "pma-vomiting", "breathlessness"];
  if (ohssIds.filter((id) => ids.has(id)).length >= 2) elevate("urgent", t("reasonOhss"));
  const preeclampsiaIds = ["preg-headache", "preg-vision", "preg-edema", "preg-rib-pain"];
  if (preeclampsiaIds.filter((id) => ids.has(id)).length >= 2) elevate("urgent", t("reasonPreeclampsia"));
  if (ids.has("preg-contractions") && (ids.has("preg-fluid") || ids.has("preg-late-bleeding")))
    elevate("urgent", t("reasonLabour"));
  if (
    ids.has("preg-sudden-pain") &&
    ["preg-late-bleeding", "preg-movements", "preg-contractions", "dizziness"].some((id) => ids.has(id))
  )
    elevate("urgent", t("reasonAbruption"));
  if (["pp-headache", "pp-vision", "pp-edema", "pp-rib-pain"].filter((id) => ids.has(id)).length >= 2)
    elevate("urgent", t("reasonPostpartumHypertension"));
  if (
    ids.has("pp-fever") &&
    ["pp-lochia", "pp-abdominal-pain", "pp-wound", "pp-breast", "pp-urinary"].some((id) => ids.has(id))
  )
    elevate("urgent", t("reasonPostpartumInfection"));

  return { level, reasons, lead };
}

export function careContextLabel(settings: CycleSettings): string {
  if (settings.careMode === "pregnancy")
    return settings.pregnancyLastPeriodStart
      ? t("ctxPregnancy", { trimester: settings.pregnancyTrimester })
      : t("ctxPregnancyUndated");
  if (symptomContext(settings) === "postpartum") return t("ctxPostpartum");
  if (settings.careMode === "pma") return t("ctxPma", { stage: settings.pmaStage });
  return t("ctxCycle");
}

export const SYMPTOM_SOURCES: Record<SymptomContext, { label: string; url: string }[]> = {
  cycle: [
    {
      label: "HAS · Infections génitales hautes",
      url: "https://www.has-sante.fr/jcms/p_3575605/fr/choix-et-durees-d-antibiotherapie-dans-les-infections-genitales-hautes-non-compliquees",
    },
    {
      label: "Assurance Maladie · Saignements anormaux",
      url: "https://www.ameli.fr/assure/sante/themes/saignements-gynecologiques-anormaux/saignements-entre-les-regles-ou-regles-tres-abondantes-longues-le-bilan",
    },
  ],
  pregnancy: [
    {
      label: "Assurance Maladie · Pré-éclampsie",
      url: "https://www.ameli.fr/assure/sante/devenir-parent/grossesse/difficultes-et-maladies-pendant-la-grossesse/preeclampsie/diagnostic-evolution",
    },
    {
      label: "RCOG · Mouvements du bébé",
      url: "https://www.rcog.org.uk/for-the-public/browse-our-patient-information/your-babys-movements-in-pregnancy/",
    },
    {
      label: "Manuel MSD · Décollement placentaire (en anglais)",
      url: "https://www.msdmanuals.com/professional/gynecology-and-obstetrics/antenatal-complications/placental-abruption-abruptio-placentae",
    },
  ],
  postpartum: [
    {
      label: "CDC · Signes d’alerte urgents chez la mère (en anglais)",
      url: "https://www.cdc.gov/hearher/maternal-warning-signs/",
    },
    { label: "NICE NG194 · Soins postnatals (en anglais)", url: "https://www.nice.org.uk/guidance/ng194" },
  ],
  pma: [
    { label: "ESHRE 2025 · Stimulation ovarienne", url: "https://www.eshre.eu/OSGuideline" },
    { label: "RCOG · Hyperstimulation ovarienne", url: "https://www.rcog.org.uk/media/d3uf5eux/pi_ohss.pdf" },
  ],
};
