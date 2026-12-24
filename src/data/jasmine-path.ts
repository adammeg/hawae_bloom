import type { Bilingual } from "@/src/data/intimacy-tools";

/**
 * "Le chemin du jasmin": five gentle steps inspired by cognitive and
 * behavioural therapy, for women whose body closes at penetration. It goes with
 * a consultation and never replaces one. By design:
 * - no insertion exercise (fingers, dilators): that belongs with a professional;
 * - buds open for the time taken, never for a penetration, a level or a score.
 */
export const JASMINE_STEPS = ["understand", "thoughts", "calm", "ladder", "talk"] as const;
export type JasmineStep = (typeof JASMINE_STEPS)[number];

/** Step 1: the circle, one card at a time, then where it can be loosened. */
export const FEAR_CIRCLE: {
  id: string;
  icon: "alert-circle-outline" | "contract-outline" | "flash-outline" | "arrow-undo-outline";
  title: Bilingual;
  text: Bilingual;
}[] = [
  {
    id: "fear",
    icon: "alert-circle-outline",
    title: { fr: "La peur", aeb: "الخوف" },
    text: {
      fr: "Une ancienne douleur, une histoire entendue, un examen difficile : le corps s’attend à avoir mal.",
      aeb: "وجيعة قديمة، حكاية سمعتها، فحص صعيب: البدن يستنّى في الوجيعة.",
    },
  },
  {
    id: "tightening",
    icon: "contract-outline",
    title: { fr: "La contraction", aeb: "الشدّة" },
    text: {
      fr: "Pour vous protéger, les muscles autour du vagin se serrent tout seuls. Comme l’œil qui se ferme quand on l’approche.",
      aeb: "باش يحميك، العضلات اللي دايرة بالمهبل تتشدّ وحدها. كيما العين تتسكّر كي حاجة تقربلها.",
    },
  },
  {
    id: "pain",
    icon: "flash-outline",
    title: { fr: "La douleur", aeb: "الوجيعة" },
    text: {
      fr: "Sur un muscle serré, tout contact brûle ou pique. La douleur est réelle, elle n’est pas « dans la tête ».",
      aeb: "كي العضلة مشدودة، أي لمسة تحرق ولّا تنغّز. الوجيعة حقيقية، موش « في راسك ».",
    },
  },
  {
    id: "avoidance",
    icon: "arrow-undo-outline",
    title: { fr: "L’évitement", aeb: "الهروب" },
    text: {
      fr: "On évite, et c’est normal. Mais le corps n’a plus l’occasion d’apprendre qu’il peut rester détendu. La peur grandit.",
      aeb: "نهربو، وهذا عادي. أما البدن ما عادش يلقى الفرصة باش يتعلّم ينجّم يقعد مرتاح. والخوف يكبر.",
    },
  },
];

/** Step 2: automatic thoughts. Three replies each; `kind` tells how the app answers, nothing is scored. */
export type ThoughtReply = { kind: "harsh" | "pressure" | "gentle"; text: Bilingual };
export type ThoughtCard = { id: string; thought: Bilingual; replies: ThoughtReply[] };

export const THOUGHT_CARDS: ThoughtCard[] = [
  {
    id: "always-hurt",
    thought: { fr: "Ça va forcément faire mal.", aeb: "بالسيف باش توجع." },
    replies: [
      { kind: "pressure", text: { fr: "Je n’ai qu’à serrer les dents.", aeb: "نشدّ في روحي ونتحمّل." } },
      {
        kind: "gentle",
        text: {
          fr: "J’ai eu mal avant. Aujourd’hui je peux aller doucement et m’arrêter quand je veux.",
          aeb: "توجعت قبل. اليوم ننجّم نمشي بالشويّة ونوقّف وقت اللي نحب.",
        },
      },
      { kind: "harsh", text: { fr: "Je n’y arriverai jamais.", aeb: "عمري ما ننجح." } },
    ],
  },
  {
    id: "not-normal",
    thought: { fr: "Je ne suis pas une femme normale.", aeb: "أنا موش مرا عادية." },
    replies: [
      {
        kind: "gentle",
        text: {
          fr: "Mon corps se protège. D’autres femmes vivent la même chose, et cela se soigne.",
          aeb: "بدني يحمي في روحو. فمّا نساء أخرين يعيشو نفس الحاجة، وتتعالج.",
        },
      },
      { kind: "harsh", text: { fr: "Il y a un défaut en moi.", aeb: "فمّا عيب فيّ." } },
      {
        kind: "pressure",
        text: { fr: "Je dois être comme les autres tout de suite.", aeb: "لازمني نولّي كيما الأخرين توّا توّا." },
      },
    ],
  },
  {
    id: "too-small",
    thought: { fr: "Mon vagin est trop petit, ou fermé.", aeb: "المهبل متاعي صغير برشا، ولّا مسكّر." },
    replies: [
      { kind: "harsh", text: { fr: "C’est donc impossible pour moi.", aeb: "يعني مستحيل بالنسبة ليّ." } },
      {
        kind: "pressure",
        text: { fr: "Il faut forcer pour qu’il s’ouvre.", aeb: "لازم بالسيف باش يتحلّ." },
      },
      {
        kind: "gentle",
        text: {
          fr: "Le plus souvent, ce sont les muscles qui se serrent. Un examen, quand je serai prête, pourra me rassurer.",
          aeb: "عادةً العضلات هي اللي تتشدّ. وفحص، كي نكون حاضرة، ينجّم يطمّني.",
        },
      },
    ],
  },
  {
    id: "partner-leaves",
    thought: { fr: "Si je n’y arrive pas, il va me quitter.", aeb: "كان ما ننجّمش، باش يسيّبني." },
    replies: [
      {
        kind: "pressure",
        text: { fr: "Je dois accepter même si j’ai mal.", aeb: "لازمني نقبل حتى كي نتوجع." },
      },
      {
        kind: "gentle",
        text: {
          fr: "Je ne sais pas ce qu’il pense. Je peux lui expliquer, et la tendresse existe aussi sans pénétration.",
          aeb: "ما نعرفش في شنوّة يخمّم. ننجّم نفسّرلو، والحنان موجود زادة من غير دخول.",
        },
      },
      { kind: "harsh", text: { fr: "Tout est de ma faute.", aeb: "الكل بسببي." } },
    ],
  },
  {
    id: "everyone",
    thought: { fr: "Toutes les autres y arrivent facilement.", aeb: "الأخرين الكل ساهلة عليهم." },
    replies: [
      {
        kind: "gentle",
        text: {
          fr: "On en parle peu. Beaucoup de femmes ont eu mal un jour sans le dire.",
          aeb: "ما نحكيوش عليها برشا. برشا نساء توجعو نهار من غير ما يقولو.",
        },
      },
      { kind: "harsh", text: { fr: "Je suis la seule.", aeb: "كان أنا وحدي." } },
      { kind: "pressure", text: { fr: "Je dois rattraper mon retard.", aeb: "لازمني نلحق عليهم." } },
    ],
  },
  {
    id: "exam",
    thought: { fr: "Chez le médecin, on va m’examiner de force.", aeb: "عند الطبيب، باش يفحصوني بالسيف." },
    replies: [
      { kind: "harsh", text: { fr: "Alors je n’irai jamais.", aeb: "إذا هكّا عمري ما نمشي." } },
      {
        kind: "gentle",
        text: {
          fr: "Je peux demander à seulement parler la première fois. Je peux dire stop à tout moment.",
          aeb: "ننجّم نطلب كان نحكيو في المرّة الأولى. وننجّم نقول وقّف في أي وقت.",
        },
      },
      {
        kind: "pressure",
        text: { fr: "Je dois me laisser faire sans rien dire.", aeb: "لازمني نخلّيهم من غير ما نتكلّم." },
      },
    ],
  },
  {
    id: "setback",
    thought: { fr: "Hier c’était mieux. J’ai tout perdu.", aeb: "البارح كان خير. ضاع الكل." },
    replies: [
      { kind: "pressure", text: { fr: "Je dois recommencer deux fois plus.", aeb: "لازمني نعاود مرّتين أكثر." } },
      { kind: "harsh", text: { fr: "Ça ne sert à rien.", aeb: "ما فيها حتى فايدة." } },
      {
        kind: "gentle",
        text: {
          fr: "Le chemin n’est pas droit. Un jour difficile n’efface pas ce que j’ai appris.",
          aeb: "الثنيّة موش ديما مستقيمة. نهار صعيب ما يفسخش اللي تعلّمتو.",
        },
      },
    ],
  },
];

/**
 * Step 4: situations she sorts herself, from easy to difficult. None asks for an
 * insertion, and none needs a partner to go further than tenderness.
 */
export const LADDER_ITEMS: { id: string; label: Bilingual; tip: Bilingual }[] = [
  {
    id: "word",
    label: { fr: "Dire « vagin » à voix haute, seule", aeb: "نقول كلمة « مهبل » بصوت عالي، وحدي" },
    tip: { fr: "Trois fois, lentement, avec une expiration.", aeb: "ثلاثة مرّات، بالشويّة، وخرّج النفس." },
  },
  {
    id: "drawing",
    label: { fr: "Regarder un dessin du corps féminin", aeb: "نتفرّج في تصويرة متاع بدن المرا" },
    tip: { fr: "Repérez la vulve, l’entrée du vagin, le périnée.", aeb: "شوف وين الفرج، مدخل المهبل وعضلات الحوض." },
  },
  {
    id: "imagine-visit",
    label: {
      fr: "Imaginer une consultation, en respirant",
      aeb: "نتخيّل استشارة طبّية، وأنا نتنفّس",
    },
    tip: { fr: "Vous êtes habillée, vous parlez, personne ne vous touche.", aeb: "إنتي لابسة، تحكي، وحدّ ما يمسّك." },
  },
  {
    id: "hand-clothes",
    label: { fr: "Poser la main sur ma vulve, habillée", aeb: "نحطّ يدي على الفرج، من فوق الحوايج" },
    tip: {
      fr: "Une main posée, sans bouger, le temps de quelques respirations.",
      aeb: "يد محطوطة، من غير حركة، كم من نفس.",
    },
  },
  {
    id: "mirror",
    label: { fr: "Regarder ma vulve dans un miroir", aeb: "نشوف الفرج متاعي في مراية" },
    tip: {
      fr: "Juste regarder. Vous n’avez rien à trouver beau ou laid.",
      aeb: "شوف برك. ما لازمش تلقاه مزيان ولّا خايب.",
    },
  },
  {
    id: "outside-touch",
    label: { fr: "Toucher l’extérieur de ma vulve, sous la douche", aeb: "نلمس الفرج من برّا، وقت الدوش" },
    tip: { fr: "Seulement l’extérieur, avec une main propre.", aeb: "من برّا برك، بيد نظيفة." },
  },
  {
    id: "tenderness",
    label: {
      fr: "Un moment de tendresse, en disant avant : pas de rapport",
      aeb: "وقت حنان، ونقولو قبل: ما فمّاش علاقة",
    },
    tip: {
      fr: "Vous choisissez ce qui est permis, et quand cela s’arrête.",
      aeb: "إنتي تختار شنوّة مسموح، ووقتاش نوقفو.",
    },
  },
  {
    id: "tell-partner",
    label: { fr: "Dire à mon partenaire ce qui me fait peur", aeb: "نقول للشريك متاعي شنوّة يخوّفني" },
    tip: { fr: "L’étape 5 vous aide à trouver les mots.", aeb: "المرحلة 5 تعاونك تلقى الكلام." },
  },
  {
    id: "talk-visit",
    label: {
      fr: "Voir un médecin ou une sage-femme, seulement pour parler",
      aeb: "نشوف طبيب ولّا قابلة، كان باش نحكي",
    },
    tip: {
      fr: "Dites-le en prenant rendez-vous : « Pas d’examen cette fois. »",
      aeb: "قولها وقت تاخذ الموعد: « المرّة هذي من غير فحص. »",
    },
  },
];

/** Step 5: sentences she can send to her partner. */
export const PARTNER_SENTENCES: { id: string; text: Bilingual }[] = [
  {
    id: "body",
    text: {
      fr: "Mon corps se serre tout seul et cela me fait mal. Je ne le fais pas exprès.",
      aeb: "بدني يتشدّ وحدو ونتوجع. ما نعملش فيها بالعاني.",
    },
  },
  {
    id: "love",
    text: { fr: "Ce n’est pas un manque d’amour pour toi.", aeb: "هذا موش نقص محبّة ليك." },
  },
  {
    id: "tenderness",
    text: {
      fr: "J’aimerais garder la tendresse, sans essayer la pénétration pour l’instant.",
      aeb: "نحبّ نخلّيو الحنان، من غير ما نجرّبو الدخول توّا.",
    },
  },
  {
    id: "stop",
    text: {
      fr: "Si je dis stop, j’ai besoin que l’on s’arrête tout de suite, sans explication.",
      aeb: "كان قلت وقّف، نحتاج نوقفو طول، من غير تفسير.",
    },
  },
  {
    id: "together",
    text: { fr: "Viendrais-tu avec moi à une consultation ?", aeb: "تجي معايا لاستشارة؟" },
  },
];

/** Number of buds of a bouquet: then a new one begins. */
export const BOUQUET_BUDS = 12;
