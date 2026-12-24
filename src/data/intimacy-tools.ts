import type { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

/**
 * Contents of the interactive intimate-health tools: subjects, questions for
 * the consultation, situations that cannot wait, true/false cards, exercises.
 * Information only: nothing here gives a score or a diagnosis.
 */
export type Bilingual = { fr: string; aeb: string };
type IconName = ComponentProps<typeof Ionicons>["name"];

export type IntimacyTopic = {
  id: string;
  icon: IconName;
  label: Bilingual;
  /** Articles proposed after a check-in, most useful first. */
  articles: string[];
  /** Questions she can tick for her consultation. The key is stored: never rename one. */
  questions: Record<string, Bilingual>;
};

export const INTIMACY_TOPICS: IntimacyTopic[] = [
  {
    id: "pain",
    icon: "medical-outline",
    label: { fr: "J’ai mal pendant ou après un rapport", aeb: "نتوجع وقت العلاقة ولّا بعدها" },
    articles: ["pain", "vaginismus", "vulvodynia", "endometriosis-sex"],
    questions: {
      "pain-cause": { fr: "D’où peut venir ma douleur ?", aeb: "الوجيعة متاعي منين تنجّم تجي؟" },
      "pain-exam": {
        fr: "L’examen est-il nécessaire aujourd’hui ? Peut-on y aller doucement ?",
        aeb: "الفحص لازم اليوم؟ وينجّم يصير بالشويّة؟",
      },
      "pain-help": {
        fr: "La rééducation du périnée ou un sexologue peuvent-ils m’aider ?",
        aeb: "تمارين عضلات الحوض ولّا مختصّ في الصحّة الجنسية ينجّمو يعاونوني؟",
      },
    },
  },
  {
    id: "impossible",
    icon: "lock-closed-outline",
    label: { fr: "La pénétration est impossible ou me fait peur", aeb: "الدخول مستحيل ولّا يخوّفني" },
    articles: ["vaginismus", "hymen", "first-time"],
    questions: {
      "impossible-name": { fr: "Est-ce un vaginisme ? Est-ce que ça se soigne ?", aeb: "هذا تشنّج مهبلي؟ يتعالج؟" },
      "impossible-steps": { fr: "Par quel exercice commencer chez moi ?", aeb: "بأي تمرين نبدا في الدار؟" },
      "impossible-couple": {
        fr: "Mon partenaire peut-il venir à la consultation ?",
        aeb: "الشريك متاعي ينجّم يجي معايا للاستشارة؟",
      },
    },
  },
  {
    id: "dryness",
    icon: "water-outline",
    label: { fr: "Je ressens une sécheresse", aeb: "عندي نشفان" },
    articles: ["lubricants", "gsm", "vulvar-care"],
    questions: {
      "dryness-product": { fr: "Quel lubrifiant ou hydratant me convient ?", aeb: "أي مزلّق ولّا مرطّب يساعدني؟" },
      "dryness-local": {
        fr: "Un traitement local est-il possible avec mes antécédents ?",
        aeb: "ينجّم يكون عندي علاج موضعي مع السوابق متاعي؟",
      },
      "dryness-medicine": {
        fr: "Un de mes médicaments peut-il en être la cause ?",
        aeb: "ينجّم دواء ناخذ فيه يكون السبب؟",
      },
    },
  },
  {
    id: "desire",
    icon: "heart-half-outline",
    label: { fr: "Mon désir a changé", aeb: "الرغبة متاعي تبدّلت" },
    articles: ["low-desire", "pleasure-desire", "medications", "menopause-desire"],
    questions: {
      "desire-cause": { fr: "Quelles causes faut-il vérifier ?", aeb: "شنيّة الأسباب اللي لازم نثبّتو فيهم؟" },
      "desire-medicine": {
        fr: "Ma contraception ou mon traitement peuvent-ils jouer ?",
        aeb: "وسيلة منع الحمل ولّا الدواء متاعي ينجّمو يأثّرو؟",
      },
      "desire-support": {
        fr: "À qui puis-je en parler, seule ou à deux ?",
        aeb: "مع شكون نحكي، وحدي ولّا مع الشريك متاعي؟",
      },
    },
  },
  {
    id: "pleasure",
    icon: "sparkles-outline",
    label: { fr: "J’ai du mal à ressentir du plaisir", aeb: "صعيب عليّ نحسّ بالمتعة" },
    articles: ["orgasm-difficulty", "pleasure-desire", "medications"],
    questions: {
      "pleasure-normal": { fr: "Est-ce fréquent ? Que peut-on faire ?", aeb: "حاجة تصير برشا؟ شنوّة نجّمو نعملو؟" },
      "pleasure-medicine": { fr: "Un médicament peut-il l’expliquer ?", aeb: "ينجّم دواء يكون السبب؟" },
    },
  },
  {
    id: "urinary",
    icon: "flash-outline",
    label: { fr: "J’ai des brûlures ou des infections urinaires", aeb: "عندي حرقان ولّا التهابات في البول" },
    articles: ["uti-after-sex", "vulvar-care", "sti-prevention"],
    questions: {
      "urinary-test": { fr: "Faut-il analyser mes urines ?", aeb: "لازم تحليل بول؟" },
      "urinary-repeat": { fr: "Comment éviter que cela revienne ?", aeb: "كيفاش نعملو باش ما ترجعش؟" },
    },
  },
  {
    id: "pelvic-floor",
    icon: "body-outline",
    label: { fr: "J’ai des fuites ou une pesanteur", aeb: "يهبط البول ولّا نحسّ بثقل" },
    articles: ["pelvic-floor", "postpartum", "gsm"],
    questions: {
      "floor-check": { fr: "Pouvez-vous évaluer mon périnée ?", aeb: "تنجّم تشوف عضلات الحوض متاعي؟" },
      "floor-rehab": { fr: "Ai-je besoin d’une rééducation ?", aeb: "نحتاج ترويض؟" },
      "floor-sport": { fr: "Quel sport puis-je reprendre, et quand ?", aeb: "أي رياضة نرجعلها، ووقتاش؟" },
    },
  },
  {
    id: "contraception",
    icon: "shield-checkmark-outline",
    label: { fr: "Je me pose des questions sur la contraception", aeb: "عندي أسئلة على منع الحمل" },
    articles: ["contraception", "emergency-contraception"],
    questions: {
      "contraception-choice": {
        fr: "Quelles méthodes sont possibles pour moi, et lesquelles sont à éviter ?",
        aeb: "أي وسائل ينجّمو يساعدوني، وأيّهم نبعّد عليهم؟",
      },
      "contraception-effects": {
        fr: "Quels effets sur mes règles, mon humeur ou mon désir ?",
        aeb: "شنوّة التأثير على العادة، المزاج ولّا الرغبة؟",
      },
      "contraception-miss": { fr: "Que faire en cas d’oubli ?", aeb: "شنوّة نعمل كي ننسى؟" },
    },
  },
  {
    id: "infection",
    icon: "bandage-outline",
    label: { fr: "Je pense à une infection ou à un dépistage", aeb: "نخمّم في عدوى ولّا في تحليل" },
    articles: ["sti-prevention", "hpv", "vulvar-care"],
    questions: {
      "infection-tests": {
        fr: "Quels dépistages me conseillez-vous, et quand ?",
        aeb: "أي تحاليل تنصحني بيهم، ووقتاش؟",
      },
      "infection-partner": { fr: "Mon partenaire doit-il être traité aussi ?", aeb: "الشريك متاعي لازمو يتداوى زادة؟" },
      "infection-private": { fr: "Le résultat reste-t-il confidentiel ?", aeb: "النتيجة تقعد سرّية؟" },
    },
  },
  {
    id: "couple",
    icon: "chatbubbles-outline",
    label: { fr: "C’est difficile d’en parler dans mon couple", aeb: "صعيب نحكيو على الموضوع مع بعضنا" },
    articles: ["healthy-relationship", "consent", "low-desire"],
    questions: {
      "couple-words": {
        fr: "Comment aborder le sujet sans se blesser ?",
        aeb: "كيفاش نحلّ الموضوع من غير ما نجرحو بعضنا؟",
      },
      "couple-together": { fr: "Une consultation à deux est-elle possible ?", aeb: "تنجّم تصير استشارة مع بعضنا؟" },
    },
  },
  {
    id: "pregnancy",
    icon: "happy-outline",
    label: { fr: "Je suis enceinte ou je viens d’accoucher", aeb: "حامل ولّا توّا ولدت" },
    articles: ["pregnancy-sex", "postpartum", "pelvic-floor"],
    questions: {
      "pregnancy-allowed": { fr: "Y a-t-il une contre-indication dans mon cas ?", aeb: "فمّا مانع في حالتي؟" },
      "pregnancy-resume": {
        fr: "Quand puis-je reprendre, et avec quelle contraception ?",
        aeb: "وقتاش نجّم نرجع، وبأي وسيلة منع حمل؟",
      },
    },
  },
];

/** Situations that must not wait: shown as soon as they are ticked, never stored. */
export type IntimacyFlag = {
  id: string;
  level: "contact" | "urgent";
  /** Shows the helpline for violence against women. */
  helpline?: boolean;
  label: Bilingual;
  advice: Bilingual;
};

export const INTIMACY_FLAGS: IntimacyFlag[] = [
  {
    id: "assault",
    level: "urgent",
    helpline: true,
    label: { fr: "On m’a forcée ou agressée", aeb: "فمّا شكون غصبني ولّا اعتدى عليّ" },
    advice: {
      fr: "Vous n’êtes pas responsable. Allez aux urgences le plus tôt possible : on peut vous soigner et prévenir une infection ou une grossesse. Si vous le pouvez, gardez vos vêtements sans les laver.",
      aeb: "موش إنتي المسؤولة. امشي للاستعجالي في أقرب وقت: ينجّمو يداويوك ويحميوك من عدوى ولّا حمل. كان تنجّم، خلّي حوايجك من غير ما تغسلهم.",
    },
  },
  {
    id: "hiv",
    level: "urgent",
    label: {
      fr: "J’ai peut-être été exposée au VIH ces derniers jours",
      aeb: "ينجّم يكون صار تعرّض للـ VIH في الأيّام هذي",
    },
    advice: {
      fr: "Un traitement préventif existe, à commencer dans les toutes premières heures si possible. Allez aux urgences sans attendre les symptômes.",
      aeb: "فمّا دواء وقائي، لازم يبدا في السوايع الأولى كان ممكن. امشي للاستعجالي من غير ما تستنّى الأعراض.",
    },
  },
  {
    id: "fever-pain",
    level: "urgent",
    label: {
      fr: "Douleur forte du bas-ventre, avec ou sans fièvre",
      aeb: "وجيعة قويّة في قاع الكرش، بالسخانة ولّا من غيرها",
    },
    advice: {
      fr: "Une douleur forte du bas-ventre, surtout avec de la fièvre, un malaise ou un retard de règles, demande un avis médical en urgence.",
      aeb: "وجيعة قويّة في قاع الكرش، خاصّة مع سخانة، دوخة ولّا عادة متأخّرة، لازمها رأي طبّي استعجالي.",
    },
  },
  {
    id: "heavy-bleeding",
    level: "urgent",
    label: { fr: "Saignement abondant", aeb: "دم كثير" },
    advice: {
      fr: "Un saignement abondant ou qui ne s’arrête pas demande un avis médical en urgence.",
      aeb: "دم كثير ولّا ما يحبسش لازمو رأي طبّي استعجالي.",
    },
  },
  {
    id: "pregnant-sign",
    level: "urgent",
    label: {
      fr: "Enceinte, avec saignement, perte de liquide ou contractions",
      aeb: "حامل، ومعاه دم، ماء هابط ولّا تقلّصات",
    },
    advice: {
      fr: "Contactez votre maternité maintenant, sans attendre le prochain rendez-vous.",
      aeb: "عيّط للماترنيتي متاعك توّا، من غير ما تستنّى الموعد الجاي.",
    },
  },
  {
    id: "unprotected",
    level: "contact",
    label: {
      fr: "Rapport non protégé il y a moins de cinq jours",
      aeb: "علاقة من غير حماية عندها أقل من خمسة أيّام",
    },
    advice: {
      fr: "Une contraception d’urgence est encore possible, et plus efficace tôt. Demandez aujourd’hui à une pharmacie, un centre de santé de base ou un centre de l’ONFP.",
      aeb: "منع الحمل الاستعجالي مازال ممكن، وينجح أكثر كي يكون بكري. اسأل اليوم في فرماسي، مركز الصحّة الأساسية ولّا مركز الديوان الوطني للأسرة.",
    },
  },
  {
    id: "bleeding-after",
    level: "contact",
    label: {
      fr: "Saignement après les rapports, ou après la ménopause",
      aeb: "دم بعد العلاقة، ولّا بعد انقطاع العادة",
    },
    advice: {
      fr: "Prenez rendez-vous rapidement pour en chercher la cause, même si le saignement est léger.",
      aeb: "خوذ موعد بالزربة باش نعرفو السبب، حتى كان الدم خفيف.",
    },
  },
];

export type TrueFalseCard = {
  id: string;
  answer: boolean;
  article: string;
  statement: Bilingual;
  why: Bilingual;
};

export const TRUE_FALSE_CARDS: TrueFalseCard[] = [
  {
    id: "blood",
    answer: false,
    article: "hymen",
    statement: { fr: "La première fois, on saigne toujours.", aeb: "المرّة الأولى ديما فيها دم." },
    why: {
      fr: "Faux. L’hymen est souple et peut s’étirer sans saigner. L’absence de sang ne prouve rien.",
      aeb: "غالط. الغشاء رطب وينجّم يتمطّط من غير دم. كي ما يكونش فمّا دم، هذا ما يثبت شي.",
    },
  },
  {
    id: "virginity-test",
    answer: false,
    article: "hymen",
    statement: {
      fr: "Un médecin peut voir si une femme a déjà eu un rapport.",
      aeb: "الطبيب ينجّم يعرف بالفحص إذا مرا صارت عندها علاقة.",
    },
    why: {
      fr: "Faux. Aucun examen ne permet de le savoir, rappelle l’Organisation mondiale de la Santé.",
      aeb: "غالط. حتى فحص ما يورّي الحاجة هذي، حسب منظّمة الصحّة العالمية.",
    },
  },
  {
    id: "first-pregnancy",
    answer: true,
    article: "first-time",
    statement: { fr: "On peut tomber enceinte dès le premier rapport.", aeb: "الحمل ينجّم يصير من أوّل علاقة." },
    why: {
      fr: "Vrai. Une contraception est utile dès la première fois, avec un préservatif contre les infections.",
      aeb: "صحيح. منع الحمل مفيد من المرّة الأولى، ومعاه الواقي ضد العدوى.",
    },
  },
  {
    id: "pain-normal",
    answer: false,
    article: "pain",
    statement: { fr: "Avoir mal pendant les rapports, c’est normal.", aeb: "عادي الواحدة تتوجع في العلاقة." },
    why: {
      fr: "Faux. C’est fréquent, mais une douleur forte ou qui revient a souvent une cause que l’on peut soigner.",
      aeb: "غالط. تصير برشا، أما وجيعة قويّة ولّا ترجع عادةً عندها سبب ينجّم يتعالج.",
    },
  },
  {
    id: "vaginismus-head",
    answer: false,
    article: "vaginismus",
    statement: {
      fr: "Le vaginisme, il suffit de se détendre et de forcer un peu.",
      aeb: "التشنّج المهبلي، يكفي ترتاح وتزيد بالسيف شويّة.",
    },
    why: {
      fr: "Faux. La contraction est involontaire et forcer l’aggrave. Des exercices progressifs aident vraiment.",
      aeb: "غالط. الشدّة تجي وحدها، وبالسيف تزيد. التمارين بالشويّة هي اللي تعاون بالحقّ.",
    },
  },
  {
    id: "sti-visible",
    answer: false,
    article: "sti-prevention",
    statement: { fr: "Une infection sexuelle se voit toujours.", aeb: "العدوى الجنسية ديما تبان." },
    why: {
      fr: "Faux. Beaucoup d’infections ne donnent aucun signe. Seul un dépistage permet de savoir.",
      aeb: "غالط. برشا التهابات ما يعطيو حتى علامة. كان التحليل اللي ينجّم يقول.",
    },
  },
  {
    id: "pill-sti",
    answer: false,
    article: "contraception",
    statement: { fr: "La pilule protège des infections sexuelles.", aeb: "الحربوشة تحمي من العدوى الجنسية." },
    why: {
      fr: "Faux. Elle protège d’une grossesse. Contre les infections, c’est le préservatif.",
      aeb: "غالط. تحمي من الحمل. ضد العدوى، الواقي.",
    },
  },
  {
    id: "oil-condom",
    answer: true,
    article: "lubricants",
    statement: { fr: "L’huile peut abîmer un préservatif en latex.", aeb: "الزيت ينجّم يفسّد واقي اللاتكس." },
    why: {
      fr: "Vrai. Avec le latex, on choisit un lubrifiant à base d’eau ou de silicone.",
      aeb: "صحيح. مع اللاتكس نختارو مزلّق أساسو الماء ولّا السيليكون.",
    },
  },
  {
    id: "emergency-five",
    answer: true,
    article: "emergency-contraception",
    statement: {
      fr: "Une contraception d’urgence est possible jusqu’à cinq jours après le rapport.",
      aeb: "منع الحمل الاستعجالي ممكن حتى لخمسة أيّام بعد العلاقة.",
    },
    why: {
      fr: "Vrai, mais elle est plus efficace le plus tôt possible.",
      aeb: "صحيح، أما كل ما كان بكري كل ما ينجح أكثر.",
    },
  },
  {
    id: "penetration",
    answer: false,
    article: "orgasm-difficulty",
    statement: {
      fr: "La pénétration suffit à toutes les femmes pour avoir un orgasme.",
      aeb: "الدخول وحدو يكفي النساء الكل باش يوصلو للنشوة.",
    },
    why: {
      fr: "Faux. Pour la plupart, la stimulation du clitoris compte beaucoup.",
      aeb: "غالط. عند أغلبهم، لمس البظر مهم برشا.",
    },
  },
  {
    id: "douche",
    answer: false,
    article: "vulvar-care",
    statement: { fr: "Il faut laver l’intérieur du vagin.", aeb: "لازم نغسلو المهبل من الداخل." },
    why: {
      fr: "Faux. Le vagin se nettoie tout seul. Les douches internes peuvent l’irriter.",
      aeb: "غالط. المهبل ينظّف روحو وحدو. كي نغسلوه من الداخل ينجّم يتقلّق.",
    },
  },
  {
    id: "menopause-end",
    answer: false,
    article: "menopause-desire",
    statement: { fr: "La ménopause, c’est la fin de la vie intime.", aeb: "انقطاع العادة هو نهاية الحياة الحميمية." },
    why: {
      fr: "Faux. La sécheresse et la douleur se soignent, et le plaisir reste possible.",
      aeb: "غالط. النشفان والوجيعة يتعالجو، والمتعة تقعد ممكنة.",
    },
  },
  {
    id: "married-consent",
    answer: true,
    article: "consent",
    statement: { fr: "Même mariée, on peut dire non.", aeb: "حتى وإنتي معرّسة، تنجّم تقول لا." },
    why: {
      fr: "Vrai. Le consentement compte à chaque fois, quelle que soit la relation.",
      aeb: "صحيح. الموافقة لازمة كل مرّة، مهما كانت العلاقة.",
    },
  },
];

export type ExercisePhase = { kind: "in" | "out" | "squeeze" | "release"; seconds: number };
export type IntimacyExercise = {
  id: string;
  icon: IconName;
  repeats: number;
  phases: ExercisePhase[];
  title: Bilingual;
  text: Bilingual;
  /** Shown before starting: who should not do it, and when to stop. */
  caution?: Bilingual;
};

const strengtheningCaution: Bilingual = {
  fr: "À éviter si la pénétration est douloureuse ou impossible : choisissez plutôt « Relâcher ». Arrêtez si cela fait mal. Ne faites pas l’exercice en urinant.",
  aeb: "بعّد عليه كان الدخول يوجع ولّا مستحيل: اختار « نرخّيو » خير. وقّف كان توجع. وما تعملش التمرين وقت تبول.",
};

export const INTIMACY_EXERCISES: IntimacyExercise[] = [
  {
    id: "breathe",
    icon: "leaf-outline",
    repeats: 12,
    phases: [
      { kind: "in", seconds: 4 },
      { kind: "out", seconds: 6 },
    ],
    title: { fr: "Respirer", aeb: "نتنفّسو" },
    text: {
      fr: "Deux minutes pour calmer le corps, avant un examen ou un moment intime.",
      aeb: "دقيقتين باش البدن يهدا، قبل فحص ولّا وقت حميمي.",
    },
  },
  {
    id: "relax",
    icon: "flower-outline",
    repeats: 12,
    phases: [
      { kind: "release", seconds: 5 },
      { kind: "out", seconds: 5 },
    ],
    title: { fr: "Relâcher le périnée", aeb: "نرخّيو عضلات الحوض" },
    text: {
      fr: "Allongée, genoux pliés. En inspirant, laissez le ventre se gonfler et le périnée descendre, sans pousser.",
      aeb: "متكّية، ركايبك مطويين. كي تتنفّس، خلّي كرشك تتنفخ وعضلات الحوض يهبطو، من غير ما تدفع.",
    },
  },
  {
    id: "squeeze-short",
    icon: "fitness-outline",
    repeats: 10,
    phases: [
      { kind: "squeeze", seconds: 2 },
      { kind: "release", seconds: 4 },
    ],
    title: { fr: "Renforcer, pour débuter", aeb: "نقوّيو، للبداية" },
    text: {
      fr: "Serrez comme pour retenir un gaz, puis relâchez complètement. Respirez normalement.",
      aeb: "شدّ كيما كي تحبّ تشدّ الريح، ومن بعد ارخي بالكامل. اتنفّس عادي.",
    },
    caution: strengtheningCaution,
  },
  {
    id: "squeeze-long",
    icon: "barbell-outline",
    repeats: 8,
    phases: [
      { kind: "squeeze", seconds: 6 },
      { kind: "release", seconds: 8 },
    ],
    title: { fr: "Renforcer, plus longtemps", aeb: "نقوّيو، أطول" },
    text: {
      fr: "Quand le premier niveau est facile. Le temps de repos compte autant que l’effort.",
      aeb: "كي يولّي المستوى الأوّل ساهل. وقت الراحة مهم قدّ المجهود.",
    },
    caution: strengtheningCaution,
  },
];
