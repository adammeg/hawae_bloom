import { LANGUAGE } from "@/src/i18n/core";
import { ARTICLE_TEXTS } from "@/src/i18n/texts/sexual-health";
import { INTIMACY_ARTICLES } from "@/src/data/intimacy-articles";

export type SexualHealthAudience = "young" | "all" | "menopause";

export type SexualHealthArticle = {
  id: string;
  audiences: SexualHealthAudience[];
  category: "Consentement" | "Prévention" | "Plaisir" | "Douleur" | "Corps" | "Ménopause" | "Relation";
  title: string;
  summary: string;
  body: string;
  keyPoints: string[];
  sourceLabel: string;
  sourceUrl: string;
  icon:
    | "shield-checkmark-outline"
    | "heart-outline"
    | "medical-outline"
    | "flower-outline"
    | "chatbubbles-outline"
    | "water-outline";
};

const ARTICLES_SOURCE: SexualHealthArticle[] = [
  {
    id: "consent",
    audiences: ["young", "all", "menopause"],
    category: "Consentement",
    title: "Le consentement, à chaque étape",
    summary: "Libre, éclairé, spécifique et révocable : il peut être retiré à tout moment.",
    body: "Une relation sexuelle ou un geste intime suppose l’accord de chaque personne. Le silence, la peur, la sidération, une pression, l’alcoolisation ou le fait d’avoir accepté auparavant ne valent pas consentement. Chacune peut changer d’avis, y compris pendant l’activité.",
    keyPoints: [
      "Demander et écouter un oui clair",
      "Respecter immédiatement un refus ou une hésitation",
      "Aucune relation ne crée une obligation sexuelle",
    ],
    sourceLabel: "Assurance Maladie · Violences sexuelles",
    sourceUrl: "https://www.ameli.fr/assure/sante/themes/violences-faites-aux-femmes/violences-femmes-sexuel",
    icon: "shield-checkmark-outline",
  },
  {
    id: "healthy-relationship",
    audiences: ["young", "all", "menopause"],
    category: "Relation",
    title: "Une relation intime respectueuse",
    summary: "Sécurité, communication et respect des limites comptent autant que les pratiques.",
    body: "Une relation saine permet de parler de ses envies, de ses limites, de contraception et de dépistage sans peur ni humiliation. Le contrôle du téléphone, la pression, les menaces, l’isolement et la diffusion d’images intimes sans accord sont des signaux d’alerte.",
    keyPoints: [
      "Vos limites sont légitimes",
      "Une image intime ne se partage jamais sans accord",
      "Demander de l’aide n’oblige pas à porter plainte",
    ],
    sourceLabel: "ACOG · Healthy Relationships",
    sourceUrl: "https://www.acog.org/womens-health/faqs/healthy-relationships",
    icon: "chatbubbles-outline",
  },
  {
    id: "pleasure-desire",
    audiences: ["young", "all", "menopause"],
    category: "Plaisir",
    title: "Désir, excitation et orgasme : pas de norme unique",
    summary: "Le désir peut être spontané ou apparaître après le début d’une intimité souhaitée.",
    body: "Le désir varie avec le sommeil, le stress, les hormones, l’image du corps, la relation, la santé et certains médicaments. Une différence de désir n’est un trouble que si elle provoque une souffrance personnelle. L’absence d’orgasme systématique ne signifie pas que la relation est anormale.",
    keyPoints: [
      "Le plaisir ne se limite pas à la pénétration",
      "La stimulation clitoridienne est centrale pour beaucoup de femmes",
      "Consultez si le changement est durable et vous fait souffrir",
    ],
    sourceLabel: "ACOG · Your Sexual Health",
    sourceUrl: "https://www.acog.org/womens-health/faqs/your-sexual-health",
    icon: "heart-outline",
  },
  {
    id: "pain",
    audiences: ["young", "all", "menopause"],
    category: "Douleur",
    title: "Une douleur sexuelle mérite une évaluation",
    summary: "Brûlure, douleur à l’entrée ou douleur profonde ne doivent pas être banalisées.",
    body: "Les causes peuvent être vulvaires, infectieuses, hormonales, musculaires ou gynécologiques, notamment endométriose, vaginisme ou vulvodynie. La prise en charge peut associer traitement de la cause, kinésithérapie pelvi-périnéale, accompagnement sexologique et adaptation des pratiques.",
    keyPoints: [
      "Ne poursuivez pas une activité douloureuse",
      "Notez le lieu, le moment et l’intensité",
      "Consultez si la douleur est fréquente, forte ou nouvelle",
    ],
    sourceLabel: "ACOG · When Sex Is Painful",
    sourceUrl: "https://www.acog.org/womens-health/faqs/when-sex-is-painful",
    icon: "medical-outline",
  },
  {
    id: "vulvar-care",
    audiences: ["young", "all", "menopause"],
    category: "Corps",
    title: "Prendre soin de la vulve sans l’irriter",
    summary: "La vulve se nettoie doucement ; le vagin ne nécessite pas de douche interne.",
    body: "Les savons parfumés, déodorants intimes, lingettes et douches vaginales peuvent accentuer irritation, brûlure ou sécheresse. Une perte, odeur, démangeaison ou lésion inhabituelle nécessite un avis plutôt qu’une automédication répétée.",
    keyPoints: [
      "Nettoyage externe doux",
      "Éviter les produits parfumés et douches vaginales",
      "Consulter en cas de symptôme persistant ou récidivant",
    ],
    sourceLabel: "ACOG · Vulvovaginal Health",
    sourceUrl: "https://www.acog.org/womens-health/faqs/vulvovaginal-health",
    icon: "flower-outline",
  },
  {
    id: "sti-prevention",
    audiences: ["young", "all"],
    category: "Prévention",
    title: "IST : prévenir, dépister, traiter",
    summary: "Le préservatif protège des IST ; le dépistage dépend des pratiques et expositions.",
    body: "Un dépistage peut être proposé après une nouvelle exposition, en cas de partenaire multiple, de symptômes ou de projet de grossesse. Après une exposition possible au VIH, un traitement post-exposition doit être discuté en urgence, idéalement sans attendre.",
    keyPoints: [
      "Préservatif externe ou interne selon la pratique",
      "Centres de dépistage anonyme et gratuit, ONFP : dépistage confidentiel",
      "Après exposition au VIH, contactez rapidement les urgences ou un centre de dépistage",
    ],
    sourceLabel: "HAS · Traitement post-exposition au VIH",
    sourceUrl:
      "https://www.has-sante.fr/upload/docs/application/pdf/2024-08/traitement_preventif_post-exposition_au_vih_-_recommandations.pdf",
    icon: "shield-checkmark-outline",
  },
  {
    id: "contraception",
    audiences: ["young", "all"],
    category: "Prévention",
    title: "Une contraception choisie, jamais imposée",
    summary: "Le choix dépend des préférences, de la santé et des contre-indications individuelles.",
    body: "Pilule, implant, dispositif intra-utérin, préservatifs et autres méthodes ont des bénéfices et contraintes différents. Le préservatif est la méthode contraceptive qui protège aussi des IST. Une contraception d’urgence est disponible après un rapport non ou mal protégé. En Tunisie, l’ONFP et les centres de santé de base proposent des consultations de planification familiale.",
    keyPoints: [
      "Réévaluer si la méthode ne vous convient pas",
      "Associer un préservatif si une protection IST est nécessaire",
      "Demander rapidement conseil pour la contraception d’urgence",
    ],
    sourceLabel: "HAS · Contraception de l’adolescente et de l’adulte",
    sourceUrl:
      "https://www.has-sante.fr/jcms/c_1752542/fr/contraception-chez-la-femme-adulte-et-de-l-adolescente-en-age-de-procreer-hors-post-partum-et-post-ivg",
    icon: "shield-checkmark-outline",
  },
  {
    id: "hpv",
    audiences: ["young", "all"],
    category: "Prévention",
    title: "HPV : vaccination et dépistage sont complémentaires",
    summary: "La vaccination prévient plusieurs cancers mais ne remplace pas le dépistage du col.",
    body: "En Tunisie, le vaccin HPV est gratuit pour les filles de 12 ans depuis avril 2025 (école ou centre de santé de base). Le dépistage du col est conseillé de 25 à 65 ans, même vaccinée.",
    keyPoints: [
      "Pour une jeune fille plus âgée, demander l’avis du centre de santé ou du médecin",
      "Dépistage à poursuivre même vaccinée",
      "Un test positif n’est pas synonyme de cancer",
    ],
    sourceLabel: "La Presse de Tunisie · Vaccination HPV (2025)",
    sourceUrl:
      "https://www.lapresse.tn/2025/03/07/tunisie-lancement-de-la-vaccination-gratuite-contre-le-cancer-du-col-de-luterus/",
    icon: "medical-outline",
  },
  {
    id: "postpartum",
    audiences: ["all"],
    category: "Corps",
    title: "Après une grossesse ou un accouchement",
    summary: "Fatigue, cicatrice, allaitement et changements hormonaux peuvent modifier l’intimité.",
    body: "Il n’existe pas de délai universel pour reprendre une activité sexuelle : elle doit être souhaitée et confortable. Une sécheresse, une douleur persistante, une sensation de pesanteur, des fuites ou une peur importante peuvent être abordées avec une sage-femme, un médecin ou un kinésithérapeute formé.",
    keyPoints: [
      "Reprendre sans pression et progressivement",
      "Lubrification et activités sans pénétration peuvent aider",
      "Signaler douleur persistante, saignement ou gêne périnéale",
    ],
    sourceLabel: "ACOG · Your Sexual Health",
    sourceUrl: "https://www.acog.org/womens-health/faqs/your-sexual-health",
    icon: "heart-outline",
  },
  {
    id: "medications",
    audiences: ["young", "all", "menopause"],
    category: "Corps",
    title: "Médicaments et santé sexuelle",
    summary: "Certains traitements peuvent modifier désir, excitation, lubrification ou orgasme.",
    body: "Antidépresseurs, certains traitements cardiovasculaires, hormonaux ou antalgiques peuvent avoir un retentissement sexuel. N’arrêtez jamais seule un traitement : un professionnel peut rechercher une autre cause, adapter la dose ou discuter une alternative.",
    keyPoints: [
      "Repérer le lien temporel avec un traitement",
      "Ne pas arrêter brutalement",
      "Parler aussi de contraception, humeur, sommeil et douleurs",
    ],
    sourceLabel: "ACOG · Your Sexual Health",
    sourceUrl: "https://www.acog.org/womens-health/faqs/your-sexual-health",
    icon: "medical-outline",
  },
  {
    id: "gsm",
    audiences: ["menopause"],
    category: "Ménopause",
    title: "Sécheresse et syndrome génito-urinaire de la ménopause",
    summary: "Sécheresse, brûlure, douleur sexuelle et symptômes urinaires ont des traitements efficaces.",
    body: "Les recommandations 2025 proposent hydratants vaginaux et lubrifiants pour la sécheresse ou la douleur. Selon les symptômes et les antécédents, un professionnel peut discuter un traitement vaginal local à faible dose ou une autre option. Les lasers et radiofréquences ne sont pas recommandés en routine faute de preuve suffisante.",
    keyPoints: [
      "Lubrifiant pendant l’activité, hydratant en entretien",
      "Éviter les irritants vulvovaginaux",
      "Consulter avant tout traitement hormonal, surtout après un cancer hormonodépendant",
    ],
    sourceLabel: "AUA/SUFU/AUGS · Guideline GSM 2025",
    sourceUrl: "https://www.isswsh.org/images/PDF/2025.04.24%20GSM%20Unabridged.pdf",
    icon: "water-outline",
  },
  {
    id: "menopause-desire",
    audiences: ["menopause"],
    category: "Ménopause",
    title: "Désir et plaisir après la ménopause",
    summary: "La ménopause ne signifie pas la fin d’une sexualité satisfaisante.",
    body: "Le désir peut être influencé par les symptômes vasomoteurs, le sommeil, la douleur, la santé mentale, la relation et les traitements. Une évaluation doit rechercher ces facteurs avant toute prescription. La testostérone n’est pas un produit de bien-être et nécessite une indication, une prescription et une surveillance spécialisées.",
    keyPoints: [
      "Traiter d’abord douleur et sécheresse",
      "Explorer sommeil, humeur, relation et médicaments",
      "Une baisse de désir n’est un trouble que si elle vous fait souffrir",
    ],
    sourceLabel: "ISSWSH · Guideline désir sexuel hypoactif",
    sourceUrl:
      "https://www.isswsh.org/resources/publications/international-society-for-the-study-of-women-s-sexual-health-clinical-practice-guideline-for-the-use-of-systemic-testosterone-for-hypoactive-sexual-desire-disorder-in-women",
    icon: "heart-outline",
  },
  {
    id: "postmenopausal-bleeding",
    audiences: ["menopause"],
    category: "Ménopause",
    title: "Saignement après la ménopause : consultez rapidement",
    summary: "Tout saignement survenant après l’installation de la ménopause doit être évalué.",
    body: "Un saignement peut avoir une cause bénigne, mais il nécessite un avis médical rapide afin d’en rechercher l’origine. Il ne faut pas l’attribuer automatiquement à la sécheresse ou à une activité sexuelle.",
    keyPoints: [
      "Prendre rendez-vous rapidement",
      "Noter quantité, durée et circonstances",
      "Consulter en urgence si le saignement est abondant ou accompagné d’un malaise",
    ],
    sourceLabel: "Assurance Maladie · Santé des femmes",
    sourceUrl: "https://www.ameli.fr/assure/sante/sante-femme",
    icon: "medical-outline",
  },
];

/** Articles in the interface language (French is the reviewed source). */
export const SEXUAL_HEALTH_ARTICLES: SexualHealthArticle[] = [
  ...ARTICLES_SOURCE.map(translated),
  ...INTIMACY_ARTICLES.map(({ fr, aeb, ...article }) => ({ ...article, ...(LANGUAGE === "aeb" ? aeb : fr) })),
];

function translated(article: SexualHealthArticle): SexualHealthArticle {
  if (LANGUAGE === "fr") return article;
  const entry = ARTICLE_TEXTS[LANGUAGE][article.id];
  return entry ? { ...article, ...entry, keyPoints: [...entry.keyPoints] } : article;
}

export const articleById = (id: string) => SEXUAL_HEALTH_ARTICLES.find((article) => article.id === id);

export { ARTICLES_SOURCE };
