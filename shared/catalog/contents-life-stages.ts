import type { EducationContent } from "../types";
import { draft } from "./contents-general";
import { REF } from "./references";

/**
 * Educational contents — life stages (pregnancy, postpartum, perimenopause,
 * menopause). ⚠️ Drafts (`in_review`): offered only once medically reviewed.
 */
export const LIFE_STAGE_CONTENTS: EducationContent[] = [
  // ---------------------------------------------------------------- Pregnancy
  draft({
    slug: "pregnancy-changes",
    title: "Les changements du corps pendant la grossesse",
    category: "pregnancy",
    targetPopulation: "Personnes enceintes",
    summary:
      "Nausées, fatigue, seins sensibles, puis dos sollicité et sommeil plus difficile : le corps s'adapte tout au long de la grossesse.",
    sections: [
      {
        heading: "Au premier trimestre",
        body: "Fatigue, nausées, envies fréquentes d'uriner et seins sensibles sont fréquents. Ils s'atténuent souvent vers la fin du premier trimestre.",
      },
      {
        heading: "Ensuite",
        body: "Reflux, constipation, jambes lourdes, douleurs ligamentaires ou lombaires sont courants. Parlez-en lors des consultations : des solutions simples existent, et certains médicaments sont à éviter sans avis.",
      },
    ],
    references: [REF.acogMonthToMonth, REF.niceAntenatal],
  }),
  draft({
    slug: "fetal-development",
    title: "Le développement du bébé, semaine après semaine",
    category: "pregnancy",
    targetPopulation: "Personnes enceintes",
    summary:
      "Les semaines de grossesse se comptent en semaines d'aménorrhée, depuis le premier jour des dernières règles. L'âge de l'embryon est d'environ deux semaines de moins.",
    sections: [
      {
        heading: "Âge gestationnel et âge embryonnaire",
        body: "L'âge gestationnel (en semaines d'aménorrhée, SA) part du premier jour des dernières règles. L'âge embryonnaire part de la fécondation, environ deux semaines plus tard. Une grossesse dure environ 40 SA, soit environ 38 semaines de développement.",
      },
      {
        heading: "La datation de votre équipe fait foi",
        body: "L'échographie du premier trimestre (mesure de la longueur cranio-caudale) permet de dater précisément la grossesse. Si votre médecin ou votre sage-femme a corrigé la date, c'est elle qu'il faut retenir.",
      },
      {
        heading: "Des repères, pas des mesures à comparer",
        body: "Les étapes du développement sont des repères généraux. Chaque grossesse est différente : seule votre équipe peut interpréter vos examens.",
      },
    ],
    references: [REF.acogMonthToMonth, REF.niceAntenatal],
  }),
  draft({
    slug: "prenatal-exams",
    version: 7,
    jurisdictions: ["TN", "INT"],
    title: "Les examens prénataux",
    category: "pregnancy",
    targetPopulation: "Personnes enceintes",
    summary:
      "Consultations régulières, examens sanguins et échographies permettent de suivre la grossesse et de proposer un dépistage.",
    sections: [
      {
        heading: "Le rythme des consultations",
        body: "L'OMS recommande au moins 8 contacts pendant la grossesse. En Tunisie, le programme national de périnatalité prévoit au moins 4 consultations prénatales, au centre de santé de base, chez votre médecin ou votre sage-femme, et trois échographies, une par trimestre. Votre équipe vous précise le calendrier adapté à votre grossesse.",
      },
      {
        heading: "Les examens",
        body: "Groupe sanguin et rhésus, recherche d'agglutinines irrégulières, sérologies (rubéole, toxoplasmose, syphilis, VIH, hépatite B), recherche de diabète gestationnel selon les facteurs de risque, dépistage de la trisomie 21 proposé. Chaque examen vous est expliqué : vous pouvez accepter ou refuser un dépistage.",
      },
      {
        heading: "Le dépistage du diabète gestationnel",
        body: "Il est proposé en présence d'au moins un facteur de risque : 40 ans ou plus, indice de masse corporelle (IMC) de 30 ou plus, diabète gestationnel lors d'une grossesse précédente, bébé de 4 kg ou plus à la naissance, diabète chez un parent, un frère ou une sœur, syndrome des ovaires polykystiques (SOPK). Il se fait en deux temps. D'abord une prise de sang à jeun entre 10 et 14 SA : à partir de 0,95 g/L, votre équipe vous propose une prise en charge. Si ce résultat est normal, un test avec 75 g de sucre à boire (HGPO) est proposé entre 24 et 28 SA, avec plusieurs prises de sang. Si vous attendez des jumeaux, seule la prise de sang du début de grossesse est recommandée. Le sucre dans les urines n'est plus conseillé pour ce dépistage. Votre équipe décide avec vous selon votre situation.",
      },
      {
        heading: "Si vous êtes rhésus négatif",
        body: "Votre équipe vous explique la prévention par immunoglobulines anti-D, proposée selon votre situation. Signalez sans attendre tout saignement, toute chute ou tout choc sur le ventre : une injection peut être nécessaire dans les 72 heures.",
      },
      {
        heading: "Les vaccins pendant la grossesse",
        body: "Certains vaccins protègent la mère et le bébé : la grippe pendant la saison, et le dTCa, un seul vaccin contre la diphtérie, le tétanos et la coqueluche. En Tunisie, le ministère de la Santé recommande une dose de dTCa à partir de 28 SA, de préférence avant 32 SA, à chaque grossesse, même si votre dernier rappel date de moins de 10 ans. Demandez à votre médecin, à votre sage-femme ou au centre de santé de base ce qui est recommandé pour vous.",
      },
    ],
    references: [
      REF.whoAntenatal,
      REF.hasPregnancyFollowUp,
      REF.niceAntenatal,
      REF.tnEssentialCare,
      REF.tnPregnancyVaccine,
      REF.cngofGestationalDiabetes,
    ],
  }),
  draft({
    slug: "pregnancy-warning-signs",
    version: 2,
    title: "Les signes d'alerte pendant la grossesse",
    category: "pregnancy",
    targetPopulation: "Personnes enceintes",
    summary:
      "Certains signes imposent de contacter sans attendre la maternité ou les urgences, à n'importe quel moment de la grossesse.",
    sections: [
      {
        heading: "Que faire",
        body: "En cas de signe d'alerte, n'attendez pas le prochain rendez-vous : appelez votre maternité ou les urgences. Il vaut mieux se déplacer pour rien que d'attendre.",
      },
    ],
    warningSigns: [
      "Saignement vaginal",
      "Perte de liquide",
      "Le bébé bouge moins ou différemment",
      "Maux de tête intenses, troubles de la vue, douleur sous les côtes ou gonflement soudain du visage et des mains",
      "Contractions régulières ou douloureuses avant 37 SA",
      "Fièvre",
      "Douleur abdominale intense",
      "Vomissements qui empêchent de garder les liquides ou les aliments",
      "Essoufflement, douleur dans la poitrine, mollet gonflé et douloureux",
      "Idées noires ou détresse importante",
    ],
    references: [REF.whoAntenatal, REF.niceAntenatal],
  }),
  draft({
    slug: "childbirth-preparation",
    version: 2,
    jurisdictions: ["TN", "INT"],
    title: "Se préparer à l'accouchement",
    category: "pregnancy",
    targetPopulation: "Personnes enceintes, à partir du deuxième trimestre",
    summary:
      "Des séances de préparation, un projet de naissance et un sac prêt à l'avance aident à aborder l'accouchement plus sereinement.",
    sections: [
      {
        heading: "La préparation",
        body: "Des séances de préparation à la naissance et à la parentalité sont proposées par certaines maternités, sages-femmes et structures de santé. Elles abordent le déroulement de l'accouchement, la gestion de la douleur, l'allaitement et le retour à la maison. Demandez à votre équipe ce qui existe près de chez vous.",
      },
      {
        heading: "Quand partir à la maternité",
        body: "Votre équipe vous donne des repères : en général, des contractions régulières et rapprochées depuis un certain temps, la perte des eaux, un saignement ou un bébé qui bouge moins. Dans le doute, appelez la maternité.",
      },
    ],
    references: [REF.hasBirthPreparation, REF.acogLabor],
  }),
  draft({
    slug: "breastfeeding-information",
    title: "S'informer sur l'allaitement, si vous le souhaitez",
    category: "pregnancy",
    targetPopulation: "Personnes enceintes qui s'interrogent sur l'alimentation de leur bébé",
    summary:
      "Allaiter, donner le biberon ou combiner les deux : c'est votre choix. S'informer à l'avance aide à décider sereinement.",
    sections: [
      {
        heading: "Les repères",
        body: "L'OMS recommande l'allaitement exclusif pendant six mois lorsqu'il est possible et souhaité. Le lait infantile est une alternative sûre lorsqu'il est préparé selon les instructions.",
      },
      {
        heading: "Un choix respecté",
        body: "Chaque situation est différente. Votre choix vous appartient et peut évoluer ; des sages-femmes et consultantes en lactation peuvent vous accompagner, quel que soit votre choix.",
      },
    ],
    references: [REF.whoBreastfeeding, REF.acogBreastfeeding],
  }),
  draft({
    slug: "postpartum-preparation",
    title: "Préparer l'après-naissance",
    category: "pregnancy",
    targetPopulation: "Personnes enceintes, au troisième trimestre",
    summary:
      "Anticiper l'aide à la maison, les rendez-vous et les signes d'alerte du post-partum facilite les premières semaines.",
    sections: [
      {
        heading: "S'organiser",
        body: "Identifier les personnes qui peuvent aider, préparer des repas à l'avance, noter les contacts utiles (maternité, sage-femme, pédiatre) et prévoir la visite postnatale.",
      },
      {
        heading: "Prendre soin de soi aussi",
        body: "Les premières semaines sont intenses physiquement et émotionnellement. Demander de l'aide est une force, pas un échec.",
      },
    ],
    references: [REF.whoPostnatal, REF.nicePostnatal],
  }),

  // ---------------------------------------------------------------- Postpartum
  draft({
    slug: "postpartum-recovery",
    version: 2,
    jurisdictions: ["TN", "INT"],
    title: "La récupération physique après l'accouchement",
    category: "postpartum",
    targetPopulation: "Personnes ayant accouché",
    summary: "Le corps se remet progressivement pendant plusieurs semaines. Chaque récupération a son rythme.",
    sections: [
      {
        heading: "Les lochies",
        body: "Après l'accouchement, des saignements appelés lochies durent plusieurs semaines : rouges les premiers jours, ils deviennent rosés puis blanchâtres et s'arrêtent en général vers 4 à 6 semaines. Un « petit retour de couches » peut survenir vers la troisième semaine.",
      },
      {
        heading: "Cicatrices et douleurs",
        body: "Périnée, épisiotomie ou césarienne demandent du temps pour cicatriser. Reposez-vous dès que possible et parlez de toute douleur persistante à votre sage-femme ou médecin.",
      },
      {
        heading: "La visite postnatale",
        body: "Une consultation postnatale est prévue dans les semaines qui suivent la naissance, au centre de santé de base, chez votre médecin ou votre sage-femme. C'est le moment de parler de récupération, de contraception, de rééducation et de votre moral.",
      },
    ],
    references: [REF.whoPostnatal, REF.nicePostnatal, REF.cngofPostpartum],
  }),
  draft({
    slug: "pelvic-floor",
    title: "La rééducation du périnée",
    category: "postpartum",
    targetPopulation: "Personnes ayant accouché",
    summary:
      "Le périnée est sollicité pendant la grossesse et l'accouchement. Des exercices et, si besoin, une rééducation l'aident à retrouver sa tonicité.",
    sections: [
      {
        heading: "Pourquoi",
        body: "Des fuites urinaires, une sensation de pesanteur ou des gaz incontrôlés sont fréquents après un accouchement. Ils ne sont pas une fatalité : une rééducation adaptée les améliore le plus souvent.",
      },
      {
        heading: "Comment",
        body: "Votre sage-femme ou kinésithérapeute évalue le périnée lors de la visite postnatale et propose des séances si nécessaire. Il est conseillé d'attendre son avis avant de reprendre une activité sportive intense.",
      },
    ],
    references: [REF.nicePostnatal, REF.cngofPostpartum, REF.acogExercisePostpartum],
  }),
  draft({
    slug: "postpartum-emotions",
    title: "Prendre soin de son moral après la naissance",
    category: "postpartum",
    targetPopulation: "Personnes ayant accouché",
    summary:
      "Joie, fatigue, larmes, inquiétude : les émotions des premières semaines sont souvent mêlées. Aucune n'est un échec.",
    sections: [
      {
        heading: "Être indulgente avec soi",
        body: "Le manque de sommeil et les changements hormonaux rendent les émotions plus intenses. Il n'existe pas de bonne façon de vivre cette période. En parler à une personne de confiance aide.",
      },
      {
        heading: "Vos notes restent privées",
        body: "Si vous notez votre humeur dans Hawae Bloom, elle reste sur votre téléphone : elle n'est jamais envoyée ni visible dans le jardin.",
      },
    ],
    warningSigns: ["Idées de vous faire du mal ou de faire du mal à votre bébé : appelez immédiatement les urgences"],
    references: [REF.whoMentalHealth, REF.acogPpd],
  }),
  draft({
    slug: "baby-blues-ppd",
    version: 2,
    jurisdictions: ["TN", "INT"],
    title: "Baby blues et dépression du post-partum",
    category: "postpartum",
    targetPopulation: "Personnes ayant accouché et leur entourage",
    summary:
      "Le baby blues est fréquent et passager. Quand la tristesse dure ou s'aggrave, il peut s'agir d'une dépression du post-partum, qui se soigne.",
    sections: [
      {
        heading: "Le baby blues",
        body: "Il touche une majorité des mères dans les jours qui suivent la naissance : larmes, irritabilité, fatigue, sentiment d'être dépassée. Il disparaît en général en moins de deux semaines.",
      },
      {
        heading: "La dépression du post-partum",
        body: "Elle touche environ une mère sur dix. Tristesse persistante, perte de plaisir, épuisement, culpabilité, anxiété importante ou difficultés à s'occuper de soi au-delà de deux semaines doivent faire consulter. Ce n'est la faute de personne, et des traitements efficaces existent.",
      },
      {
        heading: "Où trouver de l'aide",
        body: "Votre sage-femme, votre médecin, le centre de santé de base ou un psychologue peuvent vous accompagner. L'entourage peut aussi aider à demander de l'aide.",
      },
    ],
    warningSigns: [
      "Idées suicidaires ou de faire du mal au bébé",
      "Confusion, propos inhabituels, perte de contact avec la réalité (urgence psychiatrique)",
      "Incapacité à dormir même quand le bébé dort, plusieurs nuits de suite",
    ],
    references: [REF.acogPpd, REF.whoMentalHealth, REF.nicePostnatal],
  }),
  draft({
    slug: "infant-feeding",
    version: 2,
    jurisdictions: ["TN", "INT"],
    title: "Nourrir son bébé : allaitement, biberon ou les deux",
    category: "postpartum",
    targetPopulation: "Parents d'un nouveau-né",
    summary:
      "Toutes les façons de nourrir son bébé méritent du soutien. L'important est que le bébé soit nourri et que vous soyez accompagnée.",
    sections: [
      {
        heading: "Si vous allaitez",
        body: "Les débuts peuvent être difficiles : une bonne position, des tétées fréquentes et l'aide d'une sage-femme ou consultante en lactation font souvent la différence. Une douleur importante, des crevasses ou un sein rouge et douloureux avec fièvre doivent être signalés.",
      },
      {
        heading: "Si vous donnez le biberon",
        body: "Préparez le lait infantile selon les instructions (eau, dosage, hygiène). C'est un choix tout aussi légitime.",
      },
      {
        heading: "Quand demander conseil",
        body: "Si le bébé mouille peu ses couches, semble très somnolent, ne prend pas de poids ou si vous êtes inquiète, contactez la maternité, le centre de santé de base ou le pédiatre.",
      },
    ],
    references: [REF.whoBreastfeeding, REF.acogBreastfeeding, REF.nicePostnatal],
  }),
  draft({
    slug: "postpartum-warning-signs",
    title: "Les signes d'alerte après l'accouchement",
    category: "postpartum",
    targetPopulation: "Personnes ayant accouché, dans l'année qui suit",
    summary:
      "Certaines complications peuvent survenir plusieurs semaines après la naissance. Connaître les signes permet d'agir vite.",
    sections: [
      {
        heading: "Que faire",
        body: "Devant l'un de ces signes, appelez les urgences ou la maternité sans attendre, en précisant que vous avez accouché récemment.",
      },
    ],
    warningSigns: [
      "Saignement très abondant (une protection remplie en une heure ou moins) ou gros caillots",
      "Fièvre ou frissons",
      "Douleur dans la poitrine, essoufflement",
      "Maux de tête intenses, troubles de la vue",
      "Mollet rouge, gonflé, douloureux",
      "Cicatrice rouge, chaude ou qui suinte",
      "Convulsions",
      "Idées de vous faire du mal ou de faire du mal à votre bébé",
    ],
    references: [REF.whoPostnatal, REF.nicePostnatal],
  }),

  // ---------------------------------------------------------------- Perimenopause
  draft({
    slug: "perimenopause-hormones",
    title: "Comprendre les changements hormonaux de la périménopause",
    category: "perimenopause",
    targetPopulation: "Femmes généralement à partir de 40 ans",
    summary:
      "Pendant la périménopause, les hormones fluctuent avant de diminuer. Les règles deviennent irrégulières et d'autres symptômes peuvent apparaître.",
    sections: [
      {
        heading: "Une transition",
        body: "La périménopause commence souvent dans la quarantaine et dure plusieurs années. Les cycles se raccourcissent ou s'allongent, les règles peuvent être plus abondantes. Bouffées de chaleur, troubles du sommeil et variations d'humeur sont fréquents.",
      },
      {
        heading: "Contraception",
        body: "Une grossesse reste possible pendant la périménopause. Une contraception est recommandée jusqu'à la confirmation de la ménopause : parlez-en avec votre médecin.",
      },
    ],
    references: [REF.niceMenopause, REF.whoMenopause, REF.acogMenopause],
  }),
  draft({
    slug: "menstrual-transition",
    title: "Suivre l'irrégularité de ses règles",
    category: "perimenopause",
    targetPopulation: "Femmes en périménopause",
    summary:
      "Noter ses règles pendant la transition aide votre médecin à faire le point. Certains saignements doivent toujours être signalés.",
    sections: [
      {
        heading: "Ce qu'il est utile de noter",
        body: "Dates des règles, abondance, saignements entre les règles. Ces notes restent sur votre téléphone ; vous pouvez les inclure dans le résumé à partager avec votre gynécologue.",
      },
    ],
    warningSigns: [
      "Règles très abondantes avec fatigue ou essoufflement",
      "Saignements entre les règles ou après les rapports",
      "Tout saignement après 12 mois sans règles",
    ],
    references: [REF.niceMenopause],
  }),
  draft({
    slug: "hot-flashes",
    title: "Les bouffées de chaleur",
    category: "perimenopause",
    targetPopulation: "Femmes en périménopause ou ménopausées",
    summary:
      "Fréquentes pendant la transition, elles peuvent durer plusieurs années. Les noter aide à en parler avec son médecin.",
    sections: [
      {
        heading: "Ce qui peut aider",
        body: "Vêtements en couches, chambre fraîche, repérer ses déclencheurs (boissons chaudes, alcool, épices, stress), activité physique régulière, arrêt du tabac.",
      },
      {
        heading: "Des traitements existent",
        body: "Si les bouffées de chaleur gênent votre quotidien, des traitements hormonaux et non hormonaux existent. Leur choix dépend de votre santé et de vos antécédents : seule une consultation permet de décider.",
      },
    ],
    references: [REF.niceMenopause, REF.imsMenopause],
  }),
  draft({
    slug: "menopause-sleep",
    title: "Mieux dormir pendant la transition",
    category: "perimenopause",
    targetPopulation: "Femmes en périménopause ou ménopausées",
    summary:
      "Les réveils nocturnes sont fréquents pendant la transition, souvent liés aux sueurs nocturnes ou à l'anxiété.",
    sections: [
      {
        heading: "Des habitudes qui aident",
        body: "Chambre fraîche, horaires réguliers, activité physique dans la journée, moins de caféine et d'alcool, techniques de relaxation. Les thérapies cognitives et comportementales sont efficaces sur l'insomnie.",
      },
    ],
    references: [REF.niceMenopause],
  }),
  draft({
    slug: "menopause-treatments",
    title: "Les options de prise en charge de la ménopause",
    category: "menopause",
    targetPopulation: "Femmes en périménopause ou ménopausées",
    summary:
      "Traitement hormonal, traitements non hormonaux, traitements locaux, hygiène de vie : plusieurs options existent. Aucune n'est à démarrer sans évaluation médicale.",
    sections: [
      {
        heading: "Le traitement hormonal de la ménopause",
        body: "C'est le traitement le plus efficace des bouffées de chaleur. Ses bénéfices et ses risques dépendent de l'âge, du délai depuis la ménopause et des antécédents personnels et familiaux. Il se décide avec un médecin, après un bilan.",
      },
      {
        heading: "Autres options",
        body: "Des traitements non hormonaux, des traitements locaux pour la sécheresse vaginale, la thérapie cognitivo-comportementale et l'hygiène de vie peuvent aider. Hawae Bloom ne recommande aucun traitement : préparez vos questions pour la consultation.",
      },
    ],
    references: [REF.niceMenopause, REF.acogHormoneTherapy, REF.cngofMenopause],
    jurisdictions: ["INT", "FR"],
  }),

  // ---------------------------------------------------------------- Menopause
  draft({
    slug: "bone-health",
    title: "Prendre soin de ses os",
    category: "menopause",
    targetPopulation: "Femmes ménopausées ou en transition",
    summary:
      "Après la ménopause, la perte osseuse s'accélère. Activité physique, calcium, vitamine D et prévention des chutes protègent les os.",
    sections: [
      {
        heading: "Au quotidien",
        body: "Activités en charge (marche, danse) et renforcement musculaire, apports suffisants en calcium (produits laitiers, eaux riches en calcium, légumes verts) et en vitamine D, pas de tabac, alcool limité.",
      },
      {
        heading: "Le dépistage",
        body: "Selon vos facteurs de risque (fracture antérieure, corticoïdes, faible poids, antécédents familiaux), votre médecin peut proposer une ostéodensitométrie.",
      },
    ],
    references: [REF.acogOsteoporosis, REF.whoMenopause],
  }),
  draft({
    slug: "cardiovascular-prevention",
    title: "Protéger son cœur après la ménopause",
    category: "menopause",
    targetPopulation: "Femmes ménopausées ou en transition",
    summary:
      "Le risque cardiovasculaire augmente après la ménopause. Les maladies du cœur sont une cause majeure de décès chez les femmes.",
    sections: [
      {
        heading: "Les leviers",
        body: "Faire contrôler sa tension, son cholestérol et sa glycémie, bouger régulièrement, ne pas fumer, privilégier une alimentation de type méditerranéen.",
      },
      {
        heading: "Des symptômes parfois différents",
        body: "Chez les femmes, un infarctus peut se manifester par un essoufflement, une fatigue intense, des nausées ou une douleur dans le dos ou la mâchoire, pas seulement par une douleur thoracique.",
      },
    ],
    warningSigns: [
      "Douleur ou oppression dans la poitrine, essoufflement brutal, malaise : appelez immédiatement les urgences",
    ],
    references: [REF.whoMenopause, REF.niceMenopause],
  }),
  draft({
    slug: "genitourinary-symptoms",
    title: "Les symptômes génito-urinaires de la ménopause",
    category: "menopause",
    targetPopulation: "Femmes ménopausées ou en transition",
    summary:
      "Sécheresse vaginale, douleurs pendant les rapports, envies pressantes ou infections urinaires répétées sont fréquentes et se soignent.",
    sections: [
      {
        heading: "Ce qui se passe",
        body: "La baisse des œstrogènes amincit les tissus du vagin et de la vessie. Contrairement aux bouffées de chaleur, ces symptômes ont tendance à persister sans prise en charge.",
      },
      {
        heading: "Ce qui aide",
        body: "Hydratants et lubrifiants vaginaux, et, après avis médical, des traitements locaux. N'hésitez pas à en parler : ce sont des symptômes médicaux, pas un sujet tabou.",
      },
    ],
    warningSigns: ["Saignement après la ménopause", "Brûlures urinaires avec fièvre ou douleur du dos"],
    references: [REF.niceMenopause, REF.imsMenopause],
  }),
  draft({
    slug: "sexual-wellness-menopause",
    title: "Vie intime et ménopause",
    category: "menopause",
    targetPopulation: "Femmes ménopausées ou en transition, qui le souhaitent",
    summary:
      "Le désir et le confort peuvent évoluer. Ces changements sont fréquents, et des solutions existent si vous souhaitez en parler.",
    sections: [
      {
        heading: "Des changements fréquents",
        body: "Fatigue, sécheresse, douleurs, image de soi ou contexte de vie peuvent influencer la vie intime. Il n'existe aucune norme à atteindre.",
      },
      {
        heading: "En parler",
        body: "Votre gynécologue, une sage-femme ou une sexologue peuvent vous aider. La rubrique Intimité de l'application propose des informations complémentaires.",
      },
    ],
    references: [REF.imsMenopause, REF.niceMenopause],
  }),
  draft({
    slug: "menopause-consultation",
    title: "Préparer une consultation sur la ménopause",
    category: "menopause",
    targetPopulation: "Femmes en périménopause ou ménopausées",
    summary:
      "Un résumé de vos symptômes et de vos questions aide votre gynécologue à vous proposer une prise en charge adaptée.",
    sections: [
      {
        heading: "Votre résumé",
        body: "Le journal de la ménopause peut générer un résumé de vos notes (bouffées de chaleur, sommeil, humeur, symptômes génito-urinaires, règles) à partager si vous le souhaitez.",
      },
      {
        heading: "Vos questions",
        body: "Notez ce qui vous gêne le plus, vos antécédents personnels et familiaux (cancer du sein, phlébite, maladies cardiovasculaires) et les traitements que vous prenez.",
      },
    ],
    references: [REF.niceMenopause, REF.acogMenopause],
  }),
];
