import type { SexualHealthArticle } from "@/src/data/sexual-health";

/**
 * Second series of intimate-health articles (24/12/2026), written in French and
 * derja, the two languages offered to patients. Any other language falls back
 * to French; a test covers every selectable language.
 */
type Text = Pick<SexualHealthArticle, "title" | "summary" | "body" | "keyPoints">;
export type BilingualArticle = Omit<SexualHealthArticle, keyof Text> & { fr: Text; aeb: Text };

export const INTIMACY_ARTICLES: BilingualArticle[] = [
  {
    id: "first-time",
    audiences: ["young", "all"],
    category: "Corps",
    icon: "flower-outline",
    sourceLabel: "OMS · Infections sexuellement transmissibles",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)",
    fr: {
      title: "La première fois : ce qu’il faut savoir",
      summary: "Il n’y a ni bon âge universel ni performance à réussir. Le bon moment est celui que vous choisissez.",
      body: "Une première relation ne fait pas forcément mal et ne fait pas toujours saigner. Le stress contracte les muscles : prendre son temps, être excitée et utiliser un lubrifiant aident. Si la douleur est forte, on s’arrête.\n\nUne grossesse et une infection sont possibles dès le premier rapport. Le préservatif protège des deux ; une autre contraception peut s’y ajouter. Si un rapport n’a pas été protégé, demandez conseil sans attendre.",
      keyPoints: [
        "Vous pouvez dire non, ou arrêter, à tout moment",
        "Prévoir un préservatif et un lubrifiant à base d’eau",
        "Un saignement abondant ou une douleur qui dure demandent un avis",
      ],
    },
    aeb: {
      title: "المرّة الأولى: شنوّة لازم نعرفو",
      summary: "ما فمّاش عمر واحد يصلح للناس الكل، وما فمّاش حاجة لازم تنجح. الوقت المناسب هو اللي تختارو إنتي.",
      body: "العلاقة الأولى موش بالضرورة توجع، وموش ديما فيها دم. الستراس يشدّ العضلات: كي تاخذ وقتك، تكون الرغبة موجودة وتستعمل مزلّق، الأمور تسهل. كان الوجيعة قويّة، نوقفو.\n\nالحمل والعدوى ينجّمو يصيرو من أوّل علاقة. الواقي يحمي من الزوز، وتنجّم تزيد معاه وسيلة أخرى لمنع الحمل. كان صارت علاقة من غير حماية، اطلب النصيحة من غير ما تستنّى.",
      keyPoints: [
        "تنجّم تقول لا، ولّا توقّف، في أي وقت",
        "حضّر واقي ومزلّق أساسو الماء",
        "دم كثير ولّا وجيعة ما تتنحّاش لازمهم رأي طبّي",
      ],
    },
  },
  {
    id: "hymen",
    audiences: ["young", "all"],
    category: "Corps",
    icon: "shield-checkmark-outline",
    sourceLabel: "OMS · Les Nations unies demandent l’interdiction des tests de virginité",
    sourceUrl: "https://www.who.int/news/item/17-10-2018-united-nations-agencies-call-for-ban-on-virginity-testing",
    fr: {
      title: "L’hymen : vrai ou faux ?",
      summary: "Aucun examen ne peut dire si une femme a déjà eu un rapport.",
      body: "L’hymen est un repli souple à l’entrée du vagin. Sa forme varie beaucoup d’une femme à l’autre. Il peut s’étirer sans se déchirer, et une première relation peut se passer sans aucun saignement.\n\nSelon l’Organisation mondiale de la Santé, l’examen de l’hymen ne prouve rien : le « test de virginité » n’a aucune valeur médicale et peut faire souffrir. Personne ne peut vous l’imposer.",
      keyPoints: [
        "L’absence de sang ne prouve rien",
        "Le sport ou un tampon ne « changent » pas une femme",
        "Vous avez le droit de refuser cet examen",
      ],
    },
    aeb: {
      title: "غشاء البكارة: صحيح ولّا غالط؟",
      summary: "حتى فحص ما ينجّم يقول إذا مرا صارت عندها علاقة ولّا لا.",
      body: "غشاء البكارة هو طيّة رطبة في مدخل المهبل. شكلو يختلف برشا من مرا لمرا. ينجّم يتمطّط من غير ما يتقطّع، والعلاقة الأولى تنجّم تصير من غير حتى قطرة دم.\n\nحسب منظّمة الصحّة العالمية، فحص الغشاء ما يثبت شي: « كشف العذرية » ما عندو حتى قيمة طبّية وينجّم يأذي. حدّ ما ينجّم يفرضو عليك.",
      keyPoints: [
        "كي ما يكونش فمّا دم، هذا ما يثبت شي",
        "الرياضة ولّا التامبون ما « يبدّلو » حتى مرا",
        "من حقّك ترفض الفحص هذا",
      ],
    },
  },
  {
    id: "vaginismus",
    audiences: ["young", "all", "menopause"],
    category: "Douleur",
    icon: "medical-outline",
    sourceLabel: "NHS · Vaginismus",
    sourceUrl: "https://www.nhs.uk/conditions/vaginismus/",
    fr: {
      title: "Vaginisme : quand le corps se ferme",
      summary:
        "Les muscles du vagin se contractent tout seuls. Ce n’est ni un caprice ni un manque d’amour, et cela se soigne.",
      body: "Le vaginisme est une contraction involontaire au moment d’une pénétration : rapport, tampon, doigt ou examen. Elle peut brûler ou piquer. La peur d’avoir mal, une expérience douloureuse, une agression, un accouchement difficile ou une éducation où la sexualité est honteuse peuvent y contribuer. Parfois, on ne trouve pas de cause.\n\nLe traitement associe souvent exercices de relâchement, respiration, accompagnement sexologique et dilatateurs utilisés à son rythme. Forcer aggrave la contraction.",
      keyPoints: [
        "Ne forcez jamais, seule ou à deux",
        "Commencez par la respiration et le relâchement",
        "Parlez-en à un médecin ou à une sage-femme : l’examen n’est pas obligatoire le premier jour",
      ],
    },
    aeb: {
      title: "التشنّج المهبلي: كي البدن يتسكّر وحدو",
      summary: "عضلات المهبل تتشدّ وحدها. موش دلال وموش نقص محبّة، ويتعالج.",
      body: "التشنّج المهبلي هو شدّة ما تتحكّمش فيها وقت الدخول: علاقة، تامبون، صبع ولّا فحص. تنجّم تحرق ولّا تنغّز. الخوف من الوجيعة، تجربة وجعت، اعتداء، ولادة صعيبة ولّا تربية تشوف العلاقة عيب، الكل ينجّمو يكونو سبب. ومرّات ما نلقاو حتى سبب.\n\nالعلاج عادةً يجمع تمارين باش ترخّي العضلات، التنفّس، المرافقة مع مختصّ في الصحّة الجنسية وموسّعات تستعملهم على قدّك. كي تزيد بالسيف، الشدّة تزيد.",
      keyPoints: [
        "بالسيف لا، لا وحدك ولا مع الشريك متاعك",
        "ابدا بالتنفّس وترخية العضلات",
        "احكي مع طبيب ولّا قابلة: الفحص موش لازم من أوّل نهار",
      ],
    },
  },
  {
    id: "vulvodynia",
    audiences: ["young", "all", "menopause"],
    category: "Douleur",
    icon: "medical-outline",
    sourceLabel: "NHS · Vulvodynia",
    sourceUrl: "https://www.nhs.uk/conditions/vulvodynia/",
    fr: {
      title: "Brûlure de la vulve sans infection : la vulvodynie",
      summary: "Une douleur de plus de trois mois, alors que tout paraît normal à l’examen, est réelle.",
      body: "La vulvodynie est une douleur de la vulve qui dure au moins trois mois sans cause précise. Elle peut brûler, piquer ou lancer, en continu ou seulement au toucher, avec un tampon ou pendant un rapport.\n\nUn examen et un prélèvement écartent d’abord une infection ou une maladie de peau. La prise en charge vise à calmer la douleur : crème anesthésiante, rééducation du périnée, accompagnement, parfois un médicament contre la douleur des nerfs. Répéter seule les traitements contre les mycoses peut irriter davantage.",
      keyPoints: [
        "Sous-vêtements amples en coton, aucun produit parfumé",
        "Pas de traitement antimycosique répété sans avis",
        "Consultez si la douleur persiste ou revient",
      ],
    },
    aeb: {
      title: "حرقان في الفرج من غير عدوى",
      summary: "وجيعة أكثر من ثلاثة شهور، والفحص يبان عادي: الوجيعة هذي حقيقية.",
      body: "الفولفودينيا هي وجيعة في الفرج تدوم على الأقل ثلاثة شهور من غير سبب واضح. تنجّم تحرق، تنغّز ولّا تضرب، ديما ولّا كان باللمس، بالتامبون ولّا في العلاقة.\n\nالفحص والتحليل ينحّيو قبل كل شي احتمال عدوى ولّا مرض في الجلدة. العلاج هدفو يهدّن الوجيعة: كريمة تخدّر البلاصة، تمارين لعضلات الحوض، مرافقة، ومرّات دواء لوجيعة الأعصاب. كي تعاود دواء الفطريات وحدك، تنجّم تتقلّق البلاصة أكثر.",
      keyPoints: [
        "حوايج داخلية قطن وواسعة، وحتى منتوج بالريحة",
        "ما تعاودش دواء الفطريات من غير رأي طبّي",
        "استشير كان الوجيعة تقعد ولّا ترجع",
      ],
    },
  },
  {
    id: "endometriosis-sex",
    audiences: ["young", "all"],
    category: "Douleur",
    icon: "medical-outline",
    sourceLabel: "NHS · Endometriosis",
    sourceUrl: "https://www.nhs.uk/conditions/endometriosis/",
    fr: {
      title: "Douleur profonde et endométriose",
      summary:
        "Une douleur au fond du ventre pendant ou après un rapport, avec des règles très douloureuses, mérite un avis.",
      body: "L’endométriose peut donner des règles très douloureuses, des douleurs du bassin, une douleur profonde pendant ou après les rapports, en urinant ou à la selle, et une grande fatigue. Ces signes ne suffisent pas à poser le diagnostic, mais ils doivent être écoutés.\n\nChanger de position, garder le contrôle de la profondeur et choisir un moment du cycle moins douloureux peuvent aider en attendant. Des traitements contre la douleur et des traitements hormonaux existent.",
      keyPoints: [
        "Des règles qui empêchent de vivre normalement ne sont pas « normales »",
        "Notez le jour du cycle, l’endroit et l’intensité dans le journal",
        "Consultez si la douleur gêne le travail, l’école ou la vie de couple",
      ],
    },
    aeb: {
      title: "وجيعة في العمق وبطانة الرحم المهاجرة",
      summary: "وجيعة في قاع الكرش وقت العلاقة ولّا بعدها، مع عادة توجع برشا، تستاهل رأي طبّي.",
      body: "بطانة الرحم المهاجرة (الأندومتريوز) تنجّم تعطي عادة توجع برشا، وجايع في الحوض، وجيعة في العمق وقت العلاقة ولّا بعدها، كي تبول ولّا كي تدخل للتوالات، وتعب كبير. العلامات هذي وحدها ما تكفيش باش نشخّصو، أما لازم حدّ يسمعهم.\n\nكي تبدّل الوضعية، تتحكّم في العمق وتختار وقت في الدورة الوجيعة فيه أقل، ينجّم يعاون في الانتظار. فمّا أدوية للوجيعة وعلاجات بالهرمونات.",
      keyPoints: [
        "عادة تمنعك من حياتك العادية موش « حاجة عادية »",
        "اكتب في الكرّاس نهار الدورة، البلاصة والقوّة",
        "استشير كان الوجيعة تعطّلك في الخدمة، القراية ولّا في العلاقة",
      ],
    },
  },
  {
    id: "low-desire",
    audiences: ["young", "all", "menopause"],
    category: "Plaisir",
    icon: "heart-outline",
    sourceLabel: "NHS · Low sex drive",
    sourceUrl: "https://www.nhs.uk/symptoms/loss-of-libido/",
    fr: {
      title: "Quand le désir baisse",
      summary: "C’est fréquent, et souvent lié à la vie autour : fatigue, stress, douleur, couple, médicament.",
      body: "Le désir n’est pas un interrupteur. Il baisse avec le stress, l’anxiété, la dépression, les tensions dans le couple, la fatigue après une naissance, la ménopause, une sécheresse ou une douleur. Certains médicaments (antidépresseurs, tension) et une contraception hormonale peuvent aussi y contribuer, comme le diabète ou un trouble de la thyroïde.\n\nAvant de chercher un traitement, on cherche la cause. Il n’existe pas de fréquence normale : seul compte ce qui vous convient. N’arrêtez pas un médicament seule.",
      keyPoints: [
        "Traiter d’abord la douleur, la fatigue ou la sécheresse",
        "Garder des moments de tendresse sans obligation de rapport",
        "Consulter si cela dure et vous fait souffrir",
      ],
    },
    aeb: {
      title: "كي الرغبة تنقص",
      summary: "حاجة تصير برشا، وعادةً مربوطة بالحياة: تعب، ستراس، وجيعة، العلاقة، دواء.",
      body: "الرغبة موش زرّ نشعّلوه ونطفّيوه. تنقص مع الستراس، القلق، الاكتئاب، المشاكل بين الزوز، التعب بعد الولادة، انقطاع العادة، النشفان ولّا الوجيعة. بعض الأدوية (الاكتئاب، التنسيون) ومنع الحمل بالهرمونات ينجّمو يأثّرو زادة، كيما السكّر ولّا مشكل في الغدّة الدرقية.\n\nقبل ما نلوّجو على دواء، نلوّجو على السبب. ما فمّاش عدد عادي للعلاقات: المهم اللي يساعدك إنتي. ما توقّفش دواء وحدك.",
      keyPoints: [
        "نعالجو قبل الوجيعة، التعب ولّا النشفان",
        "خلّي أوقات حنان من غير ما تكون العلاقة لازمة",
        "استشير كان طوّلت الحكاية وتعّبتك",
      ],
    },
  },
  {
    id: "orgasm-difficulty",
    audiences: ["young", "all", "menopause"],
    category: "Plaisir",
    icon: "heart-outline",
    sourceLabel: "Herbenick et coll., 2018 · Étude auprès de 1 055 femmes",
    sourceUrl: "https://doi.org/10.1080/0092623X.2017.1346530",
    fr: {
      title: "Orgasme : pourquoi c’est parfois difficile",
      summary: "Pour la plupart des femmes, la pénétration seule ne suffit pas. C’est l’anatomie, pas un défaut.",
      body: "Dans une étude américaine auprès de 1 055 femmes, moins d’une sur cinq disait que la pénétration seule lui suffisait. Pour plus d’une sur trois, la stimulation du clitoris était nécessaire. Une position, un rythme ou une caresse qui conviennent à l’une ne conviennent pas forcément à l’autre.\n\nLe stress, la fatigue, une douleur, certains antidépresseurs, la ménopause ou une expérience difficile peuvent aussi gêner. Un accompagnement existe si cela vous fait souffrir.",
      keyPoints: [
        "Connaître son corps aide à dire ce que l’on aime",
        "Simuler n’aide pas l’autre à comprendre",
        "Un changement récent après un médicament se discute avec le médecin",
      ],
    },
    aeb: {
      title: "النشوة: علاش مرّات صعيبة",
      summary: "عند أغلب النساء، الدخول وحدو ما يكفيش. هذا البدن كيفاش مخلوق، موش عيب فيك.",
      body: "في دراسة أمريكية على 1 055 مرا، أقل من وحدة على خمسة قالت الدخول وحدو يكفيها. وعند أكثر من وحدة على ثلاثة، لمس البظر كان لازم. الوضعية، الإيقاع ولّا اللمسة اللي تساعد وحدة، موش بالضرورة تساعد الأخرى.\n\nالستراس، التعب، الوجيعة، بعض أدوية الاكتئاب، انقطاع العادة ولّا تجربة صعيبة ينجّمو يعطّلو زادة. فمّا مرافقة كان الحكاية تعّبتك.",
      keyPoints: [
        "كي تعرف بدنك، يسهل عليك تقول شنوّة تحبّ",
        "التمثيل ما يعاونش الآخر باش يفهم",
        "تبديل جديد بعد دواء، احكي عليه مع الطبيب",
      ],
    },
  },
  {
    id: "lubricants",
    audiences: ["young", "all", "menopause"],
    category: "Corps",
    icon: "water-outline",
    sourceLabel: "NHS · Condoms, Vaginal dryness",
    sourceUrl: "https://www.nhs.uk/contraception/methods-of-contraception/condoms/",
    fr: {
      title: "Bien choisir un lubrifiant",
      summary:
        "À tout âge, un lubrifiant peut rendre un rapport plus confortable. Tous ne vont pas avec le préservatif.",
      body: "La sécheresse peut venir d’un manque d’excitation, de l’allaitement, de la ménopause, d’un médicament ou d’un savon irritant. Un lubrifiant s’utilise au moment du rapport ; un hydratant vaginal s’utilise régulièrement, même sans rapport.\n\nAvec un préservatif en latex, choisissez un lubrifiant à base d’eau ou de silicone. L’huile, la vaseline et les crèmes grasses peuvent l’abîmer.",
      keyPoints: [
        "À base d’eau ou de silicone avec le préservatif",
        "Ni huile, ni vaseline, ni produit parfumé",
        "Un avis si la sécheresse dure plus de quelques semaines",
      ],
    },
    aeb: {
      title: "كيفاش تختار المزلّق",
      summary: "في كل عمر، المزلّق ينجّم يخلّي العلاقة مريحة أكثر. أما موش الكل يمشيو مع الواقي.",
      body: "النشفان ينجّم يجي من نقص الإثارة، الرضاعة، انقطاع العادة، دواء ولّا صابون يقلّق. المزلّق يتستعمل وقت العلاقة؛ والمرطّب المهبلي يتستعمل بصفة منتظمة، حتى من غير علاقة.\n\nمع واقي اللاتكس، اختار مزلّق أساسو الماء ولّا السيليكون. الزيت، الفازلين والكريمات الدهنية ينجّمو يفسّدوه.",
      keyPoints: [
        "أساسو الماء ولّا السيليكون مع الواقي",
        "لا زيت، لا فازلين، لا منتوج بالريحة",
        "خوذ رأي كان النشفان طوّل أكثر من كم من جمعة",
      ],
    },
  },
  {
    id: "uti-after-sex",
    audiences: ["young", "all", "menopause"],
    category: "Corps",
    icon: "water-outline",
    sourceLabel: "NHS · Urinary tract infections",
    sourceUrl: "https://www.nhs.uk/conditions/urinary-tract-infections-utis/",
    fr: {
      title: "Cystite après un rapport",
      summary: "Brûlures en urinant et envies pressantes : c’est fréquent, et ce n’est pas un manque d’hygiène.",
      body: "Pendant un rapport, des bactéries peuvent remonter vers la vessie. Uriner peu après, se laver à l’eau sans produit parfumé et boire suffisamment peuvent aider. Les spermicides peuvent augmenter le risque.\n\nUne fièvre, une douleur dans le dos ou sur le côté, ou du sang dans les urines demandent un avis rapide. Pendant la grossesse, consultez dès les premiers signes.",
      keyPoints: [
        "Uriner peu après le rapport",
        "Ne pas reprendre un ancien antibiotique sans avis",
        "Enceinte, avec fièvre ou douleur au dos : consulter tout de suite",
      ],
    },
    aeb: {
      title: "التهاب البول بعد العلاقة",
      summary: "حرقان كي تبول وتحب تدخل للتوالات بالزربة: حاجة تصير برشا، وموش نقص نظافة.",
      body: "وقت العلاقة، البكتيريا تنجّم تطلع للمبولة. كي تبول بعدها بشويّة، تغسل بالماء من غير منتوج بالريحة وتشرب بالكافي، ينجّم يعاون. المنتوجات اللي تقتل الحيوانات المنوية ينجّمو يزيدو الخطر.\n\nالسخانة، وجيعة في الظهر ولّا في الجنب، ولّا دم في البول لازمهم رأي بالزربة. وفي الحمل، استشير من أوّل العلامات.",
      keyPoints: [
        "بول بعد العلاقة بشويّة",
        "ما تعاودش مضادّ حيوي قديم من غير رأي طبّي",
        "حامل، ولّا عندك سخانة ولّا وجيعة في الظهر: استشير طول",
      ],
    },
  },
  {
    id: "emergency-contraception",
    audiences: ["young", "all"],
    category: "Prévention",
    icon: "shield-checkmark-outline",
    sourceLabel: "OMS · Contraception d’urgence",
    sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/emergency-contraception",
    fr: {
      title: "Contraception d’urgence : agir vite",
      summary:
        "Après un rapport non protégé, elle est possible jusqu’à cinq jours, mais elle marche mieux le plus tôt possible.",
      body: "Deux solutions existent : un comprimé, qui retarde l’ovulation, ou un stérilet au cuivre posé dans les cinq jours, qui est la méthode la plus efficace. Le comprimé n’interrompt pas une grossesse déjà installée.\n\nDemandez à la pharmacie, au centre de santé de base ou à un centre de l’ONFP. Si vous vomissez dans les heures qui suivent la prise, redemandez conseil. Elle ne protège pas des rapports suivants ni des infections.",
      keyPoints: [
        "Le plus tôt possible, dans les cinq jours",
        "Reprendre ou commencer une contraception ensuite, avec un avis",
        "Test de grossesse si les règles ont plus de sept jours de retard",
      ],
    },
    aeb: {
      title: "منع الحمل الاستعجالي: بالزربة",
      summary: "بعد علاقة من غير حماية، ممكن حتى لخمسة أيّام، أما كل ما كان بكري كل ما ينجح أكثر.",
      body: "فمّا زوز حلول: حربوشة توخّر الإباضة، ولّا ستيريلي بالنحاس يتركّب في الخمسة أيّام، وهو الأنجح. الحربوشة ما توقّفش حمل صار.\n\nاسأل في الفرماسي، مركز الصحّة الأساسية ولّا مركز الديوان الوطني للأسرة. كان رجّعت في السوايع اللي بعد الحربوشة، عاود اسأل. وما تحميكش من العلاقات الجاية ولا من العدوى.",
      keyPoints: [
        "في أقرب وقت، في الخمسة أيّام",
        "بعدها ابدا ولّا كمّل وسيلة منع حمل، برأي مختصّ",
        "تحليل حمل كان العادة توخّرت أكثر من سبعة أيّام",
      ],
    },
  },
  {
    id: "pregnancy-sex",
    audiences: ["all"],
    category: "Corps",
    icon: "heart-outline",
    sourceLabel: "Wdowiak et coll., 2025 · Sexualité pendant la grossesse",
    sourceUrl: "https://doi.org/10.12740/PP/199492",
    fr: {
      title: "Sexualité pendant la grossesse",
      summary:
        "Si votre équipe ne l’a pas déconseillé, une vie intime reste possible. Ne pas en avoir envie est normal aussi.",
      body: "Le désir change souvent : il baisse au premier trimestre avec la fatigue et les nausées, peut revenir au deuxième et diminuer à la fin. Le bébé est protégé dans la poche des eaux. Quand le ventre grandit, les positions sur le côté sont souvent plus confortables.\n\nVotre équipe peut déconseiller les rapports, par exemple en cas de saignement, de placenta bas inséré, de menace d’accouchement prématuré ou de rupture de la poche des eaux. Posez la question clairement.",
      keyPoints: [
        "Demandez à votre équipe s’il y a une contre-indication pour vous",
        "La tendresse compte autant que la pénétration",
        "Saignement, perte de liquide, douleur ou contractions régulières : contactez la maternité",
      ],
    },
    aeb: {
      title: "العلاقة الحميمية وقت الحمل",
      summary: "كان الفريق متاعك ما منعهاش، العلاقة تقعد ممكنة. وكي ما تكونش عندك رغبة، عادي زادة.",
      body: "الرغبة عادةً تتبدّل: تنقص في الثلث الأوّل مع التعب والغثيان، تنجّم ترجع في الثاني وتنقص في الأخّر. البيبي محمي في كيس الماء. كي تكبر الكرش، الوضعيات على الجنب عادةً مريحة أكثر.\n\nالفريق متاعك ينجّم ينصح بلاش علاقة، مثلاً كي يكون فمّا دم، بلاسنتا هابطة، خطر ولادة قبل الوقت ولّا كيس الماء تفتح. اسأل بالواضح.",
      keyPoints: [
        "اسأل الفريق متاعك كان فمّا مانع في حالتك",
        "الحنان مهم قدّ الدخول",
        "دم، ماء هابط، وجيعة ولّا تقلّصات منتظمة: عيّط للماترنيتي",
      ],
    },
  },
  {
    id: "pelvic-floor",
    audiences: ["all", "menopause"],
    category: "Corps",
    icon: "flower-outline",
    sourceLabel: "NHS · Pelvic floor exercises",
    sourceUrl: "https://www.nhs.uk/common-health-questions/womens-health/what-are-pelvic-floor-exercises/",
    fr: {
      title: "Le périnée : renforcer ou relâcher ?",
      summary:
        "Le périnée soutient la vessie, l’utérus et le rectum. Selon les femmes, il a besoin de force ou de détente.",
      body: "Des fuites en toussant ou en riant, après une naissance ou à la ménopause, peuvent s’améliorer avec des exercices réguliers. Les effets demandent souvent quelques mois. Serrez comme pour retenir un gaz, sans rentrer le ventre et sans bloquer la respiration.\n\nSi la pénétration fait mal ou paraît impossible, renforcer peut aggraver : commencez par le relâchement et demandez un avis. Après un accouchement, faites évaluer le périnée avant de reprendre un sport intense.",
      keyPoints: [
        "Un peu chaque jour vaut mieux que beaucoup une fois",
        "Pas d’exercice en urinant",
        "Avis d’une sage-femme ou d’un kinésithérapeute si fuites, pesanteur ou douleur",
      ],
    },
    aeb: {
      title: "عضلات الحوض: نقوّيو ولّا نرخّيو؟",
      summary: "عضلات الحوض تشدّ المبولة، الرحم والمصرانة. حسب كل مرا، تحتاج القوّة ولّا الراحة.",
      body: "كي يهبط البول وقت الكحّة ولّا الضحكة، بعد الولادة ولّا مع انقطاع العادة، التمارين المنتظمة تنجّم تعاون. النتيجة عادةً تحبّ كم من شهر. شدّ كيما كي تحبّ تشدّ الريح، من غير ما تدخّل كرشك ومن غير ما تحبس نفسك.\n\nكان الدخول يوجع ولّا يبان مستحيل، التقوية تنجّم تزيد المشكل: ابدا بالترخية واطلب رأي. وبعد الولادة، خلّي مختصّ يشوف العضلات قبل ما ترجع للرياضة القويّة.",
      keyPoints: [
        "شويّة كل يوم خير من برشا مرّة وحدة",
        "ما تعملش التمارين وقت تبول",
        "رأي قابلة ولّا كيني كان فمّا بول يهبط، ثقل ولّا وجيعة",
      ],
    },
  },
];
