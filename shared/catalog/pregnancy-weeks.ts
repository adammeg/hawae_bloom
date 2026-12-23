import type { EducationContent, Reference } from "../types";
import { REF } from "./references";

/**
 * Weekly pregnancy guide, by ranges of weeks of amenorrhoea (SA, counted from
 * the first day of the last period). Embryonic/fetal age is about 2 weeks
 * less. General landmarks only: never a measurement to compare with.
 *
 * The medical review goes through the server: `pregnancyGuideContent()` turns
 * this guide into the education content `pregnancy-weekly-guide`, which a
 * medical reviewer approves and publishes in the admin panel. The app shows
 * the guide as reviewed only when the published text matches this one.
 */
export type PregnancyWeekGuide = {
  fromWeek: number;
  toWeek: number;
  development: string;
  forYou: string;
  followUp: string;
  references: Reference[];
};

export const PREGNANCY_WEEKS: PregnancyWeekGuide[] = [
  {
    fromWeek: 0,
    toWeek: 7,
    development:
      "L'embryon s'implante puis ses principaux organes commencent à se former. Le cœur commence à battre vers 6 SA (environ 4 semaines de développement).",
    forYou:
      "Fatigue, nausées et seins sensibles sont fréquents. Pensez à l'acide folique si votre médecin vous l'a conseillé.",
    followUp:
      "Prenez rendez-vous pour la première consultation de grossesse. Tout saignement ou douleur d'un seul côté doit être signalé rapidement.",
    references: [REF.acogMonthToMonth, REF.whoAntenatal],
  },
  {
    fromWeek: 8,
    toWeek: 11,
    development: "L'embryon devient fœtus vers 10 SA (environ 8 semaines de développement). Les membres se dessinent.",
    forYou: "Les nausées sont souvent à leur maximum. Hydratez-vous et fractionnez les repas.",
    followUp:
      "Première consultation et bilan sanguin. Programmez l'échographie du premier trimestre : elle se fait entre 11 SA et 13 SA + 6 jours. Si vous avez un facteur de risque de diabète gestationnel, une glycémie à jeun est proposée entre 10 et 14 SA.",
    references: [REF.acogMonthToMonth, REF.hasPregnancyFollowUp, REF.cngofGestationalDiabetes],
  },
  {
    fromWeek: 12,
    toWeek: 15,
    development: "Le fœtus mesure quelques centimètres et bouge déjà, sans que vous le sentiez encore.",
    forYou: "Les nausées s'atténuent souvent. L'énergie revient pour beaucoup de femmes.",
    followUp:
      "Échographie du premier trimestre, entre 11 SA et 13 SA + 6 jours, si elle n'est pas encore faite : elle précise la datation de la grossesse. Un dépistage peut vous être proposé et expliqué. La glycémie à jeun, proposée en cas de facteur de risque de diabète gestationnel, se fait avant 14 SA.",
    references: [REF.hasPregnancyFollowUp, REF.niceAntenatal, REF.cngofGestationalDiabetes],
  },
  {
    fromWeek: 16,
    toWeek: 19,
    development: "Le squelette se renforce, le fœtus entend progressivement les sons.",
    forYou: "Certaines femmes commencent à sentir les premiers mouvements, souvent entre 16 et 22 SA.",
    followUp: "Consultation mensuelle. Parlez des préparations à la naissance proposées près de chez vous.",
    references: [REF.acogMonthToMonth, REF.hasBirthPreparation],
  },
  {
    fromWeek: 20,
    toWeek: 23,
    development: "Les mouvements deviennent plus nets. Les organes poursuivent leur maturation.",
    forYou: "Le ventre s'arrondit, le dos peut être sollicité.",
    followUp:
      "Échographie du deuxième trimestre, morphologique (généralement entre 20 et 25 SA). À partir de 20 SA, maux de tête intenses, troubles de la vue ou gonflement soudain doivent faire appeler la maternité.",
    references: [REF.hasPregnancyFollowUp, REF.niceAntenatal],
  },
  {
    fromWeek: 24,
    toWeek: 27,
    development: "Le fœtus grandit et prend du poids, ses poumons se développent.",
    forYou:
      "Reflux, jambes lourdes ou crampes sont fréquents. Si vous avez un facteur de risque de diabète gestationnel et que votre glycémie à jeun était normale en début de grossesse, le test avec 75 g de sucre (HGPO) est proposé entre 24 et 28 SA.",
    followUp:
      "Consultation mensuelle. Repérez les mouvements habituels de votre bébé : un changement doit faire appeler la maternité.",
    references: [REF.acogMonthToMonth, REF.niceAntenatal, REF.cngofGestationalDiabetes],
  },
  {
    fromWeek: 28,
    toWeek: 31,
    development: "Début du troisième trimestre : le fœtus ouvre les yeux et continue de grandir.",
    forYou: "Le sommeil peut devenir plus difficile. Reposez-vous dès que possible.",
    followUp: "Consultation mensuelle, éventuelles séances de préparation à la naissance.",
    references: [REF.hasBirthPreparation, REF.acogMonthToMonth],
  },
  {
    fromWeek: 32,
    toWeek: 35,
    development: "Le fœtus prend du poids et se positionne souvent tête en bas.",
    forYou: "Essoufflement et envies fréquentes d'uriner sont courants.",
    followUp:
      "Échographie du troisième trimestre (généralement entre 30 et 35 SA). Préparez le sac pour la maternité et notez les repères pour partir.",
    references: [REF.hasPregnancyFollowUp, REF.acogLabor],
  },
  {
    fromWeek: 36,
    toWeek: 39,
    development: "Le bébé est considéré à terme à partir de 37 SA.",
    forYou: "Des contractions irrégulières peuvent survenir. Écoutez les repères donnés par votre maternité.",
    followUp:
      "Consultations rapprochées. Perte des eaux, saignement, contractions régulières ou bébé qui bouge moins : appelez la maternité.",
    references: [REF.acogLabor, REF.niceAntenatal],
  },
  {
    fromWeek: 40,
    toWeek: 43,
    development:
      "Le terme est fixé à 41 SA (287 jours après le premier jour des dernières règles). En cas de diabète gestationnel ou de retard de croissance, votre équipe peut prévoir l'accouchement plus tôt. Seule une minorité de bébés naît le jour prévu.",
    forYou: "L'attente peut être longue : vous n'y êtes pour rien.",
    followUp:
      "Votre maternité organise une surveillance rapprochée à l'approche du terme et décide de la conduite à tenir s'il est dépassé.",
    references: [REF.niceAntenatal, REF.tnEssentialCare],
  },
];

export function pregnancyWeekGuide(weeks: number): PregnancyWeekGuide | undefined {
  return PREGNANCY_WEEKS.find((guide) => weeks >= guide.fromWeek && weeks <= guide.toWeek);
}

export const PREGNANCY_GUIDE_SLUG = "pregnancy-weekly-guide";

/** Sections of the reviewable content: one per range of weeks, in the order shown in the app. */
export function pregnancyGuideSections(): EducationContent["sections"] {
  return PREGNANCY_WEEKS.map((week) => ({
    heading: `${week.fromWeek}–${week.toWeek} SA`,
    body: `Le développement : ${week.development}\n\nPour vous : ${week.forYou}\n\nVotre suivi : ${week.followUp}`,
  }));
}

/** The weekly guide as an education content, for the medical review workflow. */
export function pregnancyGuideContent(base: Pick<EducationContent, "author" | "reviewDueAt">): EducationContent {
  const references = new Map(
    PREGNANCY_WEEKS.flatMap((week) => week.references).map((reference) => [reference.url, reference]),
  );
  return {
    slug: PREGNANCY_GUIDE_SLUG,
    // Bump at every change of the guide text: a new version goes back to medical review.
    version: 6,
    title: "Guide de grossesse semaine par semaine",
    category: "pregnancy",
    targetPopulation: "Femmes enceintes : repères affichés dans le parcours grossesse, selon l'âge gestationnel",
    summary:
      "Repères généraux par tranche de semaines d'aménorrhée (SA) : développement, ce que vous pouvez ressentir, votre suivi. L'âge embryonnaire est d'environ 2 semaines de moins.",
    sections: pregnancyGuideSections(),
    references: [...references.values()],
    jurisdictions: ["TN", "INT"],
    author: base.author,
    reviewDueAt: base.reviewDueAt,
    status: "in_review",
  };
}
