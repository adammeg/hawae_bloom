import type { EducationContent } from "../types";
import { REF } from "./references";

/**
 * Educational contents — general categories.
 *
 * ⚠️ DRAFTS written for Hawae Bloom and NOT yet medically reviewed
 * (status `in_review`). They are offered to patients only once a medical
 * reviewer approved and published them in the admin.
 */
export const DRAFT_AUTHOR = "Équipe éditoriale Hawae Bloom (projet rédigé avec assistance IA, à relire)";
export const DRAFT_REVIEW_DUE = "2027-12-19";

export function draft(
  content: Omit<EducationContent, "version" | "author" | "status" | "reviewDueAt" | "jurisdictions"> &
    Partial<Pick<EducationContent, "version" | "jurisdictions">>,
): EducationContent {
  return {
    version: 1,
    author: DRAFT_AUTHOR,
    status: "in_review",
    reviewDueAt: DRAFT_REVIEW_DUE,
    jurisdictions: ["INT"],
    ...content,
  };
}

const CONSULT =
  "En cas de doute, ou si un symptôme vous inquiète, consultez une professionnelle de santé. Ces informations ne remplacent pas une consultation.";

export const GENERAL_CONTENTS: EducationContent[] = [
  // ---------------------------------------------------------------- Body awareness
  draft({
    slug: "breast-changes",
    version: 2,
    jurisdictions: ["TN", "INT"],
    title: "Connaître ses seins et leurs changements normaux",
    category: "body_awareness",
    targetPopulation: "Adolescentes et femmes adultes",
    summary:
      "Les seins changent au fil du cycle, de la grossesse et de l'âge. Les connaître aide à repérer un changement inhabituel, sans remplacer le dépistage.",
    sections: [
      {
        heading: "Des changements normaux",
        body: "Avant les règles, les seins peuvent être plus sensibles, gonflés ou un peu irréguliers au toucher. Ces variations disparaissent généralement après les règles. Ils changent aussi pendant la grossesse, l'allaitement et à la ménopause.",
      },
      {
        heading: "Être attentive, sans s'inquiéter",
        body: "Observer ses seins de temps en temps permet de remarquer un changement. Cette attention ne remplace pas le dépistage du cancer du sein : en Tunisie, une mammographie est le plus souvent proposée tous les deux ans à partir de 50 ans, et plus tôt en cas d'antécédents familiaux. Votre médecin vous indique le rythme adapté à votre âge et à vos antécédents.",
      },
    ],
    warningSigns: [
      "Une boule nouvelle qui persiste après les règles",
      "Une modification de la peau (rétraction, aspect de peau d'orange, rougeur persistante)",
      "Un écoulement du mamelon, surtout s'il est sanglant",
      "Un mamelon qui se rétracte nouvellement",
      "Une grosseur sous l'aisselle",
    ],
    references: [REF.figo, REF.hasCervicalScreening],
  }),
  draft({
    slug: "vaginal-discharge",
    title: "Les pertes vaginales physiologiques",
    category: "body_awareness",
    targetPopulation: "Adolescentes et femmes adultes",
    summary:
      "Des pertes blanches ou transparentes sont normales : elles protègent et nettoient le vagin, et leur aspect varie au cours du cycle.",
    sections: [
      {
        heading: "Ce qui est normal",
        body: "Les pertes sont plus abondantes, claires et filantes autour de l'ovulation, plus épaisses en deuxième partie de cycle. Elles augmentent souvent pendant la grossesse. Une odeur légère est normale.",
      },
      {
        heading: "Prendre soin de soi",
        body: "Une toilette externe à l'eau ou avec un savon doux suffit. Les douches vaginales et produits parfumés déséquilibrent la flore et sont déconseillés.",
      },
    ],
    warningSigns: [
      "Odeur forte ou désagréable",
      "Pertes vertes, grises ou très épaisses comme du lait caillé",
      "Démangeaisons, brûlures, douleur pendant les rapports",
      "Fièvre ou douleur du bas-ventre associée",
      "Saignements en dehors des règles",
    ],
    references: [REF.acogVaginitis],
  }),
  draft({
    slug: "ovulation",
    title: "Comprendre l'ovulation",
    category: "body_awareness",
    targetPopulation: "Adolescentes et femmes en âge de procréer",
    summary:
      "L'ovulation libère un ovocyte, en général environ 14 jours avant les règles suivantes. La période fertile couvre quelques jours autour d'elle.",
    sections: [
      {
        heading: "Comment ça marche",
        body: "Au milieu du cycle, une hormone (la LH) déclenche la libération d'un ovocyte. Il vit environ 24 heures ; les spermatozoïdes peuvent survivre jusqu'à 5 jours. La période fertile va donc d'environ 5 jours avant l'ovulation jusqu'au lendemain.",
      },
      {
        heading: "Des cycles qui varient",
        body: "La date d'ovulation change d'un cycle à l'autre, surtout si les cycles sont irréguliers. Les calendriers donnent une estimation : ils ne sont pas une méthode de contraception fiable.",
      },
    ],
    references: [REF.acogPrepregnancy, REF.hasContraception],
  }),
  draft({
    slug: "when-to-consult",
    title: "Savoir quand consulter",
    category: "body_awareness",
    targetPopulation: "Toutes les femmes",
    summary:
      "Certains signes justifient un avis médical rapide, d'autres une consultation programmée. Savoir les distinguer aide à agir au bon moment.",
    sections: [
      {
        heading: "Consulter rapidement",
        body: "Une douleur intense et brutale du ventre, un saignement abondant, une fièvre élevée avec douleur pelvienne, un malaise : appelez les urgences ou consultez sans attendre.",
      },
      {
        heading: "Prendre rendez-vous",
        body: "Des règles qui changent nettement, des saignements entre les règles ou après les rapports, des douleurs pendant les rapports, une absence de règles inexpliquée méritent une consultation programmée.",
      },
    ],
    warningSigns: [
      "Douleur abdominale intense et brutale",
      "Saignement très abondant ou malaise",
      "Fièvre avec douleur du bas-ventre",
      "Douleur thoracique ou essoufflement brutal",
    ],
    references: [REF.figo],
  }),

  // ---------------------------------------------------------------- Menstrual health
  draft({
    slug: "cycle-tracking",
    title: "Suivre son cycle, si on le souhaite",
    category: "menstrual_health",
    targetPopulation: "Personnes qui ont leurs règles",
    summary:
      "Noter le premier jour des règles aide à connaître la durée de son cycle et à préparer une consultation. C'est un choix personnel, jamais une obligation.",
    sections: [
      {
        heading: "À quoi ça sert",
        body: "Connaître la durée habituelle de ses cycles (en général entre 21 et 35 jours chez l'adulte) permet de repérer un changement et de répondre facilement aux questions de votre médecin.",
      },
      {
        heading: "Vos données restent chez vous",
        body: "Dans Hawae Bloom, les dates de règles sont enregistrées uniquement sur votre téléphone, dans une base chiffrée. La mission se valide sans transmettre aucune date.",
      },
    ],
    references: [REF.acogDysmenorrhea],
  }),
  draft({
    slug: "cycle-variations",
    title: "Les variations du cycle",
    category: "menstrual_health",
    targetPopulation: "Personnes qui ont leurs règles",
    summary:
      "Un cycle peut varier de quelques jours d'un mois à l'autre. Stress, voyage, sport intense ou maladie peuvent le décaler.",
    sections: [
      {
        heading: "Ce qui est habituel",
        body: "Les premières années après les premières règles et à l'approche de la ménopause, les cycles sont souvent irréguliers. Une variation de quelques jours est fréquente à tout âge.",
      },
      {
        heading: "Quand en parler",
        body: "Des cycles de moins de 21 jours ou de plus de 35 jours de façon répétée, une absence de règles pendant 3 mois ou des règles très abondantes méritent une consultation. Si une grossesse est possible, un test est utile en cas de retard.",
      },
    ],
    references: [REF.figo, REF.acogDysmenorrhea],
  }),
  draft({
    slug: "menstrual-pain",
    title: "Comprendre les douleurs de règles",
    category: "menstrual_health",
    targetPopulation: "Personnes qui ont leurs règles",
    summary:
      "Des crampes au début des règles sont fréquentes. Une douleur qui empêche les activités habituelles n'est pas « normale » et mérite d'être évaluée.",
    sections: [
      {
        heading: "Pourquoi ça fait mal",
        body: "L'utérus se contracte pour évacuer sa muqueuse, sous l'effet de substances appelées prostaglandines. La chaleur, l'activité physique douce et certains antidouleurs peuvent soulager ; demandez conseil avant de prendre un médicament.",
      },
      {
        heading: "Quand consulter",
        body: "Une douleur qui résiste aux antidouleurs habituels, qui s'aggrave avec les années, qui fait manquer l'école ou le travail, ou qui survient aussi pendant les rapports peut révéler une endométriose ou une autre cause : parlez-en à un médecin.",
      },
    ],
    warningSigns: [
      "Douleur brutale et intense différente des règles habituelles",
      "Douleur avec fièvre",
      "Possibilité de grossesse avec douleur et saignement",
    ],
    references: [REF.acogDysmenorrhea],
  }),
  draft({
    slug: "pms",
    title: "Le syndrome prémenstruel",
    category: "menstrual_health",
    targetPopulation: "Personnes qui ont leurs règles",
    summary:
      "Fatigue, irritabilité, seins sensibles, ballonnements : ces symptômes des jours précédant les règles sont fréquents et disparaissent avec elles.",
    sections: [
      {
        heading: "Les reconnaître",
        body: "Le syndrome prémenstruel associe des symptômes physiques et émotionnels qui reviennent à chaque cycle, dans les jours précédant les règles, puis s'atténuent. Les noter quelques cycles aide à les identifier.",
      },
      {
        heading: "Ce qui peut aider",
        body: "Activité physique régulière, sommeil suffisant, alimentation équilibrée et réduction de la caféine aident souvent. Si les symptômes sont intenses et perturbent la vie quotidienne, des traitements existent : parlez-en à un médecin.",
      },
    ],
    references: [REF.acogPms],
  }),
  draft({
    slug: "first-periods",
    title: "Les premières règles",
    category: "menstrual_health",
    targetPopulation: "Adolescentes",
    summary:
      "Les premières règles arrivent le plus souvent entre 10 et 15 ans. Les premières années, les cycles sont souvent irréguliers.",
    sections: [
      {
        heading: "À quoi s'attendre",
        body: "Les règles durent en général 3 à 7 jours. Serviettes, tampons, culottes ou coupes menstruelles : chacune choisit ce qui lui convient. Changer de protection régulièrement suffit à la plupart des besoins.",
      },
      {
        heading: "En parler",
        body: "Une adulte de confiance, l'infirmière scolaire ou un médecin peuvent répondre à vos questions. Consultez si vous n'avez pas eu vos règles à 15 ans, si elles sont très douloureuses ou très abondantes.",
      },
    ],
    references: [REF.acogDysmenorrhea, REF.figo],
  }),

  // ---------------------------------------------------------------- Emotional wellness
  draft({
    slug: "emotional-wellbeing",
    title: "Prendre des nouvelles de soi",
    category: "emotional_wellness",
    targetPopulation: "Toutes les utilisatrices",
    summary: "Noter son humeur peut aider à mieux se connaître. Ce n'est ni un diagnostic, ni une obligation.",
    sections: [
      {
        heading: "Un geste simple",
        body: "Prendre une minute pour se demander comment on va, ce qui pèse et ce qui fait du bien, aide à repérer ses besoins. Dans Hawae Bloom, votre humeur reste sur votre téléphone : elle n'est jamais envoyée au serveur ni visible dans le jardin.",
      },
      {
        heading: "Quand demander de l'aide",
        body: "Une tristesse ou une perte d'intérêt qui durent plus de deux semaines, des troubles du sommeil importants ou une anxiété envahissante méritent d'en parler à un professionnel.",
      },
    ],
    warningSigns: ["Idées de mort ou de vous faire du mal : appelez immédiatement les urgences ou une ligne d'écoute"],
    references: [REF.whoMentalHealth],
  }),
  draft({
    slug: "stress",
    title: "Reconnaître son niveau de stress",
    category: "emotional_wellness",
    targetPopulation: "Toutes les utilisatrices",
    summary:
      "Le stress est une réaction normale. Quand il devient permanent, il peut affecter le sommeil, l'humeur et le cycle.",
    sections: [
      {
        heading: "Les signes",
        body: "Tension musculaire, sommeil agité, irritabilité, difficultés de concentration, maux de tête ou de ventre peuvent traduire un stress prolongé.",
      },
      {
        heading: "Des pistes",
        body: "Identifier ce qui génère du stress, s'accorder des pauses, bouger, parler à une personne de confiance. Si le stress devient envahissant, un professionnel peut vous accompagner.",
      },
    ],
    references: [REF.whoMentalHealth],
  }),
  draft({
    slug: "breathing",
    title: "Un exercice de respiration",
    category: "emotional_wellness",
    targetPopulation: "Toutes les utilisatrices",
    summary: "Respirer lentement, en allongeant l'expiration, aide le corps à se détendre en quelques minutes.",
    sections: [
      {
        heading: "L'exercice",
        body: "Installez-vous confortablement. Inspirez par le nez pendant 4 secondes, expirez doucement pendant 6 secondes. Répétez pendant 2 à 3 minutes. Si vous ressentez un vertige, reprenez une respiration normale.",
      },
    ],
    references: [REF.whoMentalHealth],
  }),
  draft({
    slug: "relaxation",
    title: "Des techniques de relaxation",
    category: "emotional_wellness",
    targetPopulation: "Toutes les utilisatrices",
    summary:
      "Relaxation musculaire, marche, étirements ou pleine conscience : plusieurs techniques simples aident à relâcher la tension.",
    sections: [
      {
        heading: "Relâcher les muscles",
        body: "Contractez un groupe de muscles 5 secondes (mains, épaules, mâchoire), puis relâchez lentement en observant la différence. Parcourez ainsi tout le corps.",
      },
      {
        heading: "Trouver ce qui vous convient",
        body: "Il n'y a pas de bonne méthode unique. Quelques minutes par jour suffisent pour commencer.",
      },
    ],
    references: [REF.whoMentalHealth],
  }),

  // ---------------------------------------------------------------- Prevention
  draft({
    slug: "hpv-vaccination",
    version: 2,
    jurisdictions: ["TN", "INT"],
    title: "La vaccination contre le papillomavirus (HPV)",
    category: "prevention",
    targetPopulation: "Adolescentes, jeunes femmes et parents",
    summary:
      "Le vaccin HPV protège contre les virus responsables de la plupart des cancers du col de l'utérus. Il est plus efficace avant les premiers rapports.",
    sections: [
      {
        heading: "Pourquoi se faire vacciner",
        body: "Les papillomavirus se transmettent très facilement lors des contacts intimes. La vaccination réduit fortement le risque de lésions précancéreuses et de cancers.",
      },
      {
        heading: "Quand",
        body: "L'OMS recommande de vacciner les filles de 9 à 14 ans. En Tunisie, le vaccin fait partie du calendrier national depuis avril 2025 : il est gratuit pour les filles de 12 ans, à l'école (6e année primaire) ou au centre de santé de base. Pour une jeune fille plus âgée, demandez au centre de santé de base ou à votre médecin. Le vaccin ne remplace pas le dépistage du col.",
      },
    ],
    references: [REF.whoHpv, REF.hasHpvVaccine, REF.tnHpvVaccine],
  }),
  draft({
    slug: "cervical-screening",
    version: 2,
    jurisdictions: ["TN", "INT"],
    title: "Le dépistage du cancer du col de l'utérus",
    category: "prevention",
    targetPopulation: "Femmes de 25 à 65 ans",
    summary: "Un dépistage régulier permet de détecter et traiter des lésions avant qu'elles ne deviennent un cancer.",
    sections: [
      {
        heading: "Comment ça se passe",
        body: "Un prélèvement rapide est fait au niveau du col lors d'un examen gynécologique. Il recherche des cellules anormales (frottis) ou le virus HPV (test HPV).",
      },
      {
        heading: "À quel rythme",
        body: "En Tunisie, le dépistage est conseillé de 25 à 65 ans, par frottis ou par test HPV selon votre âge et ce qui est disponible près de chez vous. L'OMS recommande un test HPV à partir de 30 ans. Votre médecin, votre sage-femme ou le centre de santé de base vous indique le rythme adapté à votre situation.",
      },
    ],
    references: [REF.hasCervicalScreening, REF.whoCervical],
  }),
  draft({
    slug: "warning-signs-general",
    title: "Les signes qui doivent faire consulter",
    category: "prevention",
    targetPopulation: "Toutes les femmes",
    summary: "Connaître quelques signes d'alerte gynécologiques aide à ne pas attendre quand il ne faut pas.",
    sections: [
      {
        heading: "Saignements inhabituels",
        body: "Saignements entre les règles, après les rapports ou après la ménopause : ils doivent toujours être signalés à un médecin.",
      },
      {
        heading: "Douleurs et autres signes",
        body: "Douleur pelvienne qui s'installe, pertes anormales persistantes, boule dans un sein, amaigrissement inexpliqué : consultez.",
      },
    ],
    warningSigns: [
      "Saignement après la ménopause",
      "Saignement abondant avec malaise",
      "Douleur intense et brutale du bas-ventre",
    ],
    references: [REF.figo, REF.whoCervical],
  }),
  draft({
    slug: "consultation-questions",
    title: "Préparer ses questions pour une consultation gynécologique",
    category: "prevention",
    targetPopulation: "Toutes les femmes",
    summary: "Noter ses questions à l'avance aide à profiter pleinement du temps de consultation.",
    sections: [
      {
        heading: "Avant le rendez-vous",
        body: "Notez la date de vos dernières règles, vos traitements, vos questions et ce qui vous préoccupe. Vous pouvez exporter votre suivi en PDF depuis les réglages.",
      },
      {
        heading: "Pendant",
        body: "Vous pouvez demander à être accompagnée, poser toutes vos questions, demander des explications et refuser ou interrompre un examen.",
      },
    ],
    references: [REF.figo],
  }),

  // ---------------------------------------------------------------- Lifestyle
  draft({
    slug: "hydration",
    title: "Bien s'hydrater",
    category: "lifestyle",
    targetPopulation: "Toutes les utilisatrices",
    summary:
      "L'eau est la meilleure boisson. Les besoins augmentent avec la chaleur, l'activité physique, la grossesse et l'allaitement.",
    sections: [
      {
        heading: "Repères",
        body: "Boire régulièrement au cours de la journée, sans attendre d'avoir soif, en privilégiant l'eau. Limiter les boissons sucrées. Certaines maladies (cardiaques ou rénales) nécessitent des consignes particulières de votre médecin.",
      },
    ],
    references: [REF.whoNutrition],
  }),
  draft({
    slug: "physical-activity",
    title: "Bouger au quotidien",
    category: "lifestyle",
    targetPopulation: "Toutes les utilisatrices",
    summary:
      "L'OMS recommande aux adultes 150 à 300 minutes d'activité modérée par semaine. Toute activité compte, même courte.",
    sections: [
      {
        heading: "Repères",
        body: "Marche rapide, vélo, danse, natation : l'idéal est de combiner une activité d'endurance et un renforcement musculaire deux fois par semaine. Commencez doucement et augmentez progressivement.",
      },
      {
        heading: "Adapter",
        body: "Pendant la grossesse, après un accouchement ou en cas de maladie, demandez conseil à votre professionnel de santé pour adapter l'activité.",
      },
    ],
    references: [REF.whoActivity],
  }),
  draft({
    slug: "sleep-hygiene",
    title: "Prendre soin de son sommeil",
    category: "lifestyle",
    targetPopulation: "Toutes les utilisatrices",
    summary: "Des horaires réguliers, une chambre calme et moins d'écrans le soir favorisent un sommeil réparateur.",
    sections: [
      {
        heading: "Des habitudes qui aident",
        body: "Se coucher et se lever à heures régulières, limiter la caféine après midi, éviter les écrans dans l'heure qui précède le coucher, garder une chambre fraîche et sombre.",
      },
      {
        heading: "Quand en parler",
        body: "Des difficultés à dormir qui durent plus de trois mois, des ronflements avec pauses respiratoires ou une somnolence importante dans la journée méritent une consultation.",
      },
    ],
    references: [REF.whoActivity],
  }),
  draft({
    slug: "balanced-nutrition",
    title: "Une alimentation équilibrée",
    category: "lifestyle",
    targetPopulation: "Toutes les utilisatrices",
    summary:
      "Des fruits, des légumes, des légumineuses et des céréales complètes chaque jour, moins de sel, de sucre et de graisses transformées.",
    sections: [
      {
        heading: "Repères de l'OMS",
        body: "Au moins 400 g de fruits et légumes par jour, limiter les sucres libres et le sel (moins de 5 g par jour), privilégier les graisses insaturées (huile d'olive, poissons). L'objectif est de se faire du bien, sans culpabilité.",
      },
    ],
    references: [REF.whoNutrition],
  }),

  // ---------------------------------------------------------------- Reproductive health
  draft({
    slug: "contraception-overview",
    title: "Les méthodes de contraception",
    category: "reproductive_health",
    targetPopulation: "Personnes susceptibles de devenir enceintes",
    summary:
      "Il existe de nombreuses méthodes : la meilleure est celle qui vous convient, choisie avec un professionnel de santé.",
    sections: [
      {
        heading: "Les grandes familles",
        body: "Méthodes hormonales (pilule, patch, anneau, implant, DIU hormonal, injection), DIU au cuivre, préservatifs (seuls à protéger aussi des infections sexuellement transmissibles), méthodes définitives. Leur efficacité dépend aussi de la facilité d'utilisation.",
      },
      {
        heading: "Contraception d'urgence",
        body: "Après un rapport non protégé, une contraception d'urgence (pilule ou DIU au cuivre) peut éviter une grossesse : plus elle est prise tôt, plus elle est efficace. Demandez conseil rapidement à une pharmacie ou un médecin.",
      },
    ],
    references: [REF.hasContraception],
    jurisdictions: ["INT", "FR"],
  }),
  draft({
    slug: "fertility-basics",
    title: "Comprendre la fertilité",
    category: "reproductive_health",
    targetPopulation: "Personnes ayant un projet de grossesse",
    summary:
      "La plupart des couples obtiennent une grossesse dans l'année. La fertilité diminue progressivement avec l'âge, plus nettement après 35 ans.",
    sections: [
      {
        heading: "Quand consulter",
        body: "Il est recommandé de consulter après 12 mois d'essais sans grossesse, ou après 6 mois si vous avez 35 ans ou plus, ou plus tôt en cas de cycles très irréguliers, d'endométriose connue ou d'antécédents particuliers.",
      },
      {
        heading: "Pour les deux partenaires",
        body: "Un bilan de fertilité concerne les deux partenaires. Le tabac, l'alcool et certaines expositions professionnelles peuvent réduire la fertilité.",
      },
    ],
    references: [REF.acogInfertility, REF.niceFertility],
  }),
  draft({
    slug: "preconception",
    version: 2,
    title: "Préparer une grossesse",
    category: "reproductive_health",
    targetPopulation: "Personnes ayant un projet de grossesse",
    summary:
      "Une consultation avant la grossesse permet de faire le point sur la santé, les traitements et les vaccinations.",
    sections: [
      {
        heading: "L'acide folique",
        body: "L'OMS et les sociétés savantes recommandent 0,4 mg d'acide folique par jour, au moins un mois avant la conception et jusqu'à 12 semaines de grossesse, pour réduire le risque de malformations du tube neural. Certaines situations nécessitent une dose différente, prescrite par votre médecin.",
      },
      {
        heading: "Faire le point",
        body: "Vaccinations à vérifier avant la grossesse (rubéole, varicelle ; d'autres vaccins se font pendant la grossesse), traitements en cours (ne les arrêtez pas sans avis), arrêt du tabac et de l'alcool, maladies chroniques à équilibrer.",
      },
    ],
    references: [REF.acogPrepregnancy, REF.whoAntenatal],
  }),
  draft({
    slug: "menopause-basics",
    title: "La ménopause en quelques mots",
    category: "reproductive_health",
    targetPopulation: "Toutes les femmes, en particulier à partir de 40 ans",
    summary:
      "La ménopause correspond à l'arrêt définitif des règles. Elle est confirmée après 12 mois sans règles et survient en moyenne vers 51 ans.",
    sections: [
      {
        heading: "Trois périodes",
        body: "La périménopause est la période de transition, avec des cycles irréguliers. La ménopause est confirmée, après coup, au bout de 12 mois sans règles. La post-ménopause désigne les années qui suivent.",
      },
      {
        heading: "Pas de diagnostic par l'âge",
        body: "L'âge seul ne suffit pas à dire où vous en êtes. Une ménopause avant 40 ans doit toujours faire consulter.",
      },
    ],
    references: [REF.whoMenopause, REF.niceMenopause],
  }),
];

export const CONSULT_NOTICE = CONSULT;
