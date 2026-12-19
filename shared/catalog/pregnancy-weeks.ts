import type { Reference } from "../types";
import { REF } from "./references";

/**
 * Weekly pregnancy guide, by ranges of weeks of amenorrhoea (SA, counted from
 * the first day of the last period). Embryonic/fetal age is about 2 weeks
 * less. General landmarks only: never a measurement to compare with.
 *
 * ⚠️ Draft (`in_review`): to be validated by the medical team like the other
 * education contents.
 */
export type PregnancyWeekGuide = {
  fromWeek: number;
  toWeek: number;
  development: string;
  forYou: string;
  followUp: string;
  references: Reference[];
};

export const PREGNANCY_WEEKS_STATUS = "in_review" as const;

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
    followUp: "Première consultation, bilan sanguin et préparation de l'échographie du premier trimestre.",
    references: [REF.acogMonthToMonth, REF.hasPregnancyFollowUp],
  },
  {
    fromWeek: 12,
    toWeek: 15,
    development: "Le fœtus mesure quelques centimètres et bouge déjà, sans que vous le sentiez encore.",
    forYou: "Les nausées s'atténuent souvent. L'énergie revient pour beaucoup de femmes.",
    followUp:
      "Échographie du premier trimestre (vers 12 SA en France) : elle précise la datation de la grossesse. Un dépistage peut vous être proposé et expliqué.",
    references: [REF.hasPregnancyFollowUp, REF.niceAntenatal],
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
      "Échographie du deuxième trimestre (vers 22 SA en France). À partir de 20 SA, maux de tête intenses, troubles de la vue ou gonflement soudain doivent faire appeler la maternité.",
    references: [REF.hasPregnancyFollowUp, REF.niceAntenatal],
  },
  {
    fromWeek: 24,
    toWeek: 27,
    development: "Le fœtus grandit et prend du poids, ses poumons se développent.",
    forYou:
      "Reflux, jambes lourdes ou crampes sont fréquents. Le dépistage du diabète gestationnel peut être proposé selon votre situation.",
    followUp:
      "Consultation mensuelle. Repérez les mouvements habituels de votre bébé : un changement doit faire appeler la maternité.",
    references: [REF.acogMonthToMonth, REF.niceAntenatal],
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
      "Échographie du troisième trimestre (vers 32 SA en France). Préparez le sac pour la maternité et notez les repères pour partir.",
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
      "La date prévue d'accouchement est estimée à 40 SA (280 jours après les dernières règles, règle de Naegele) ; en France, le terme retenu est 41 SA. Seule une minorité de bébés naît le jour prévu.",
    forYou: "L'attente peut être longue : vous n'y êtes pour rien.",
    followUp: "Une surveillance rapprochée est organisée par votre maternité lorsque le terme est dépassé.",
    references: [REF.niceAntenatal, REF.hasPregnancyFollowUp],
  },
];

export function pregnancyWeekGuide(weeks: number): PregnancyWeekGuide | undefined {
  return PREGNANCY_WEEKS.find((guide) => weeks >= guide.fromWeek && weeks <= guide.toWeek);
}
