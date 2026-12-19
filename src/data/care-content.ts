import { LANGUAGE } from "@/src/i18n/core";
import { CARE_MODE_TEXTS, TIP_TEXTS } from "@/src/i18n/texts/care-content";
import type { CareMode, CareTip } from "@/src/types/content";

const CARE_MODE_SOURCE: Record<
  CareMode,
  {
    label: string;
    eyebrow: string;
    title: string;
    subtitle: string;
  }
> = {
  cycle: {
    label: "Cycle & gynécologie",
    eyebrow: "SUIVI GYNÉCOLOGIQUE",
    title: "Votre santé gynécologique, à votre rythme.",
    subtitle: "Cycle, prévention et repères pour préparer vos consultations.",
  },
  pregnancy: {
    label: "Grossesse",
    eyebrow: "SUIVI DE GROSSESSE",
    title: "Une grossesse accompagnée, étape par étape.",
    subtitle: "Des repères par trimestre à partager avec votre sage-femme ou médecin.",
  },
  pma: {
    label: "Parcours PMA",
    eyebrow: "PARCOURS PMA",
    title: "Votre parcours PMA, avec des repères clairs.",
    subtitle: "Bilan, décisions partagées, traitement et accompagnement au même endroit.",
  },
};

const CARE_TIPS_SOURCE: CareTip[] = [
  {
    id: "cycle-screening",
    mode: "cycle",
    category: "Prévention",
    title: "Dépistage du col de l’utérus",
    summary: "Le rythme dépend de votre âge et de vos antécédents.",
    body: "En Tunisie, le dépistage est conseillé de 25 à 65 ans, par frottis ou par test HPV selon votre âge et ce qui est disponible près de chez vous. Votre médecin, votre sage-femme ou le centre de santé de base adapte ce calendrier à votre situation.",
    icon: "medical",
    featured: true,
    sourceLabel: "OMS · Cancer du col de l’utérus",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/cervical-cancer",
  },
  {
    id: "cycle-hpv",
    mode: "cycle",
    category: "Prévention",
    title: "Vaccination HPV et dépistage",
    summary: "La vaccination complète la prévention, sans remplacer le dépistage.",
    body: "En Tunisie, le vaccin HPV fait partie du calendrier national depuis avril 2025 : il est gratuit pour les filles de 12 ans, à l’école ou au centre de santé de base. Même vaccinée, une femme poursuit le dépistage recommandé.",
    icon: "heart",
    sourceLabel: "La Presse de Tunisie · Vaccination HPV (2025)",
    sourceUrl:
      "https://www.lapresse.tn/2025/03/07/tunisie-lancement-de-la-vaccination-gratuite-contre-le-cancer-du-col-de-luterus/",
  },
  {
    id: "cycle-estimates",
    mode: "cycle",
    category: "Cycle",
    title: "Les dates restent des estimations",
    summary: "Le calendrier aide à observer, pas à diagnostiquer ou assurer une contraception.",
    body: "Notez les changements inhabituels et apportez-les à votre consultation. En cas de douleur intense, saignement important, malaise ou inquiétude, demandez rapidement un avis médical.",
    icon: "leaf",
    sourceLabel: "HawaeMD · Information de sécurité",
    sourceUrl: "https://www.has-sante.fr/",
  },
  {
    id: "pregnancy-first-visit",
    mode: "pregnancy",
    trimester: 1,
    category: "Suivi",
    title: "Première consultation avant la fin du 3e mois",
    summary: "Elle confirme le terme et organise votre programme de suivi.",
    body: "Cette consultation, au centre de santé de base, chez votre médecin ou votre sage-femme, fait le point sur votre santé, les traitements, les expositions et les examens utiles. L’acide folique est prescrit jusqu’à 12 semaines selon votre situation.",
    icon: "medical",
    featured: true,
    sourceLabel: "Assurance Maladie · Suivi de grossesse",
    sourceUrl:
      "https://www.ameli.fr/assure/sante/devenir-parent/grossesse/grossesse-en-bonne-sante/grossesse/grossesse-soins-dentaires-dentiste-consultation",
  },
  {
    id: "pregnancy-monthly",
    mode: "pregnancy",
    trimester: 2,
    category: "Calendrier",
    title: "Des consultations régulières",
    summary: "Le programme national prévoit au moins 4 consultations prénatales et 3 échographies.",
    body: "En Tunisie, le programme national de périnatalité prévoit au moins 4 consultations prénatales et une échographie par trimestre. L’OMS recommande au moins 8 contacts. Votre équipe peut proposer un suivi plus rapproché.",
    icon: "medical",
    featured: true,
    sourceLabel: "Ministère de la Santé / UNFPA · Soins essentiels",
    sourceUrl: "https://tunisia.unfpa.org/sites/default/files/pub-pdf/paniers%20des%20soins%20essentiels.pdf",
  },
  {
    id: "pregnancy-preparation",
    mode: "pregnancy",
    trimester: 3,
    category: "Préparation",
    title: "Préparer la naissance avec l’équipe",
    summary: "Questions, projet de naissance et retour à domicile se préparent ensemble.",
    body: "Utilisez les consultations et les séances de préparation pour exprimer vos besoins, parler de la naissance et du soutien après l’accouchement.",
    icon: "heart",
    featured: true,
    sourceLabel: "HAS · Chronologie du suivi",
    sourceUrl:
      "https://www.has-sante.fr/upload/docs/application/pdf/2024-02/reco411_grossesse_vulnerabilite_recommandations_cd_2024_01_11_vd.pdf",
  },
  {
    id: "pregnancy-warning",
    mode: "pregnancy",
    trimester: "all",
    category: "Sécurité",
    title: "Un signe vous inquiète ?",
    summary: "Saignement, douleur importante ou malaise nécessitent un avis sans attendre.",
    body: "En cas de saignement, douleur intense, perte de liquide, fièvre, maux de tête inhabituels, malaise ou diminution des mouvements du bébé, contactez votre maternité ou les urgences. N’attendez pas une réponse de l’application.",
    icon: "medical",
    sourceLabel: "Assurance Maladie · Suivi médical",
    sourceUrl: "https://www.ameli.fr/assure/sante/devenir-parent/grossesse",
  },
  {
    id: "pma-evaluation",
    mode: "pma",
    category: "Parcours",
    title: "Une évaluation médicale personnalisée",
    summary: "Le bilan précède le choix de la stratégie de PMA.",
    body: "L’équipe clinico-biologique évalue la santé, les causes éventuelles, les chances de réussite, les risques et la technique la plus appropriée. Le parcours varie selon chaque situation.",
    icon: "medical",
    featured: true,
    sourceLabel: "Agence de la biomédecine · Étapes de l’AMP",
    sourceUrl:
      "https://www.agence-biomedecine.fr/fr/don-de-gametes-et-assistance-medicale-a-la-procreation/quelles-sont-les-differentes-etapes-des-parcours-d-assistance-medicale-a-la-procreation",
  },
  {
    id: "pma-consent",
    mode: "pma",
    category: "Décision partagée",
    title: "Comprendre avant de consentir",
    summary: "Bénéfices, risques, alternatives, délais et chances de réussite doivent être expliqués.",
    body: "Posez vos questions et demandez des chiffres adaptés à votre situation. Le consentement intervient après l’évaluation médicale, avant l’organisation de la tentative.",
    icon: "heart",
    sourceLabel: "Agence de la biomédecine · Parcours AMP",
    sourceUrl:
      "https://www.agence-biomedecine.fr/fr/don-de-gametes-et-assistance-medicale-a-la-procreation/quelles-sont-les-differentes-etapes-des-parcours-d-assistance-medicale-a-la-procreation",
  },
  {
    id: "pma-lifestyle",
    mode: "pma",
    category: "Préconception",
    title: "Préparer la grossesse avec l’équipe",
    summary: "Alimentation, tabac, alcool, activité et folates peuvent être abordés avant le traitement.",
    body: "Une alimentation équilibrée, l’arrêt du tabac, l’absence d’alcool en vue d’une grossesse et une supplémentation en acide folique sont à discuter avec votre professionnel.",
    icon: "nutrition",
    sourceLabel: "Assurance Maladie · Parcours infertilité",
    sourceUrl:
      "https://www.ameli.fr/assure/sante/devenir-parent/concevoir-un-enfant/sterilite-pma-infertilite/prise-charge-infertilite",
  },
  {
    id: "pma-addons",
    mode: "pma",
    category: "Vigilance",
    title: "Prudence avec les traitements additionnels",
    summary: "Beaucoup d’« add-ons » n’ont pas démontré un bénéfice pour toutes les patientes.",
    body: "Avant un examen ou traitement additionnel, demandez le niveau de preuve, les risques, le coût et le bénéfice attendu dans votre cas. L’ESHRE déconseille l’usage routinier de nombreux add-ons au bénéfice incertain.",
    icon: "leaf",
    sourceLabel: "ESHRE · Add-ons en médecine reproductive",
    sourceUrl: "https://www.eshre.eu/Guidelines-and-Legal/Guidelines/Addons",
  },
];

/** Care modes in the interface language (French is the reviewed source). */
export const CARE_MODE_CONTENT: typeof CARE_MODE_SOURCE =
  LANGUAGE === "fr" ? CARE_MODE_SOURCE : CARE_MODE_TEXTS[LANGUAGE];

/** Advice tips in the interface language. */
export const CARE_TIPS: CareTip[] = CARE_TIPS_SOURCE.map((tip) => {
  if (LANGUAGE === "fr") return tip;
  const entry = TIP_TEXTS[LANGUAGE][tip.id];
  return entry ? { ...tip, category: entry[0], title: entry[1], summary: entry[2], body: entry[3] } : tip;
});

export function tipsForMode(mode: CareMode, trimester: 1 | 2 | 3): CareTip[] {
  return CARE_TIPS.filter(
    (tip) => tip.mode === mode && (mode !== "pregnancy" || tip.trimester === "all" || tip.trimester === trimester),
  );
}

/** French source, for tests and translations. */
export { CARE_TIPS_SOURCE };
