import type { CareMode } from "@/src/types/content";
import type { Language } from "../core";

/**
 * Care modes and advice tips in the other languages (medical texts: to be
 * reviewed like the French source in `src/data/care-content.ts`). Keyed by
 * tip id; a test checks every tip is covered.
 */
type OtherLanguage = Exclude<Language, "fr">;
type ModeEntry = { label: string; eyebrow: string; title: string; subtitle: string };
type TipEntry = [category: string, title: string, summary: string, body: string];

export const CARE_MODE_TEXTS: Record<OtherLanguage, Record<CareMode, ModeEntry>> = {
  ar: {
    cycle: {
      label: "الدورة وأمراض النساء",
      eyebrow: "المتابعة النسائية",
      title: "صحتكِ النسائية، على إيقاعكِ.",
      subtitle: "الدورة والوقاية ومعالم لتحضير استشاراتكِ.",
    },
    pregnancy: {
      label: "الحمل",
      eyebrow: "متابعة الحمل",
      title: "حمل مرافَق، خطوة بخطوة.",
      subtitle: "معالم لكل ثلث تشاركينها مع قابلتكِ أو طبيبكِ.",
    },
    pma: {
      label: "مسار الإنجاب المساعد",
      eyebrow: "الإنجاب المساعد",
      title: "مسار الإنجاب المساعد، بمعالم واضحة.",
      subtitle: "التحاليل والقرارات المشتركة والعلاج والمرافقة في مكان واحد.",
    },
  },
  en: {
    cycle: {
      label: "Cycle & gynaecology",
      eyebrow: "GYNAECOLOGICAL CARE",
      title: "Your gynaecological health, at your pace.",
      subtitle: "Cycle, prevention and landmarks to prepare your consultations.",
    },
    pregnancy: {
      label: "Pregnancy",
      eyebrow: "PREGNANCY CARE",
      title: "A supported pregnancy, step by step.",
      subtitle: "Landmarks for each trimester to share with your midwife or doctor.",
    },
    pma: {
      label: "Fertility treatment",
      eyebrow: "FERTILITY TREATMENT",
      title: "Your fertility pathway, with clear landmarks.",
      subtitle: "Tests, shared decisions, treatment and support in one place.",
    },
  },
  aeb: {
    cycle: {
      label: "الدورة وطبّ النساء",
      eyebrow: "متابعة طبّ النساء",
      title: "صحّتك النسائية، على قدّك.",
      subtitle: "الدورة، الوقاية ومعالم باش تحضّري للاستشارات.",
    },
    pregnancy: {
      label: "الحمل",
      eyebrow: "متابعة الحمل",
      title: "حمل مرافق، خطوة بخطوة.",
      subtitle: "معالم لكل ثلث تشاركيهم مع القابلة ولّا الطبيب متاعك.",
    },
    pma: {
      label: "مسار الإنجاب",
      eyebrow: "مسار الإنجاب",
      title: "مسار الإنجاب متاعك، بمعالم واضحة.",
      subtitle: "التحاليل، القرارات مع بعضكم، الدواء والمرافقة في بلاصة وحدة.",
    },
  },
};

export const TIP_TEXTS: Record<OtherLanguage, Record<string, TipEntry>> = {
  ar: {
    "cycle-screening": [
      "الوقاية",
      "الكشف عن سرطان عنق الرحم",
      "الإيقاع يتعلّق بعمركِ وسوابقكِ.",
      "في تونس، يُنصح بالكشف من 25 إلى 65 سنة، بمسحة عنق الرحم أو باختبار فيروس الورم الحليمي حسب عمركِ وما هو متوفّر قربكِ. يكيّف طبيبكِ أو قابلتكِ أو مركز الصحة الأساسية هذا الجدول حسب وضعكِ.",
    ],
    "cycle-hpv": [
      "الوقاية",
      "لقاح فيروس الورم الحليمي والكشف",
      "اللقاح يكمّل الوقاية دون أن يعوّض الكشف.",
      "في تونس، أصبح لقاح فيروس الورم الحليمي جزءًا من الرزنامة الوطنية منذ أفريل 2025: هو مجاني للفتيات في سن 12 سنة، في المدرسة أو في مركز الصحة الأساسية. حتى بعد التلقيح، تواصل المرأة الكشف الموصى به.",
    ],
    "cycle-estimates": [
      "الدورة",
      "التواريخ تبقى تقديرية",
      "تساعد الرزنامة على الملاحظة، لا على التشخيص ولا على منع الحمل.",
      "سجّلي التغييرات غير المعتادة واحمليها إلى استشارتكِ. في حال ألم شديد أو نزيف غزير أو توعّك أو قلق، اطلبي رأيًا طبيًا بسرعة.",
    ],
    "pregnancy-first-visit": [
      "المتابعة",
      "الاستشارة الأولى قبل نهاية الشهر الثالث",
      "تؤكّد موعد الولادة وتنظّم برنامج متابعتكِ.",
      "هذه الاستشارة، في مركز الصحة الأساسية أو لدى طبيبكِ أو قابلتكِ، تقيّم صحتكِ وعلاجاتكِ والتعرّضات والفحوص المفيدة. يوصف حمض الفوليك حتى 12 أسبوعًا حسب وضعكِ.",
    ],
    "pregnancy-monthly": [
      "الرزنامة",
      "استشارات منتظمة",
      "يتضمّن البرنامج الوطني 4 استشارات قبل الولادة على الأقل و3 تصويرات بالصدى.",
      "في تونس، يتضمّن البرنامج الوطني للفترة المحيطة بالولادة 4 استشارات قبل الولادة على الأقل وتصويرًا بالصدى لكل ثلث. توصي منظمة الصحة العالمية بـ 8 لقاءات على الأقل. يمكن لفريقكِ اقتراح متابعة أقرب.",
    ],
    "pregnancy-preparation": [
      "التحضير",
      "التحضير للولادة مع الفريق",
      "الأسئلة ومشروع الولادة والعودة إلى البيت تُحضَّر معًا.",
      "استعملي الاستشارات وحصص التحضير للتعبير عن احتياجاتكِ والحديث عن الولادة والدعم بعدها.",
    ],
    "pregnancy-warning": [
      "السلامة",
      "علامة تقلقكِ؟",
      "النزيف أو الألم الشديد أو التوعّك يستدعي رأيًا دون انتظار.",
      "في حال نزيف، ألم شديد، فقدان سائل، حمّى، صداع غير معتاد، توعّك أو قلّة حركة الجنين، اتصلي بقسم الولادة أو بالطوارئ. لا تنتظري ردًا من التطبيق.",
    ],
    "pma-evaluation": [
      "المسار",
      "تقييم طبي شخصي",
      "تسبق التحاليل اختيار استراتيجية الإنجاب المساعد.",
      "يقيّم الفريق الطبي والبيولوجي الصحة والأسباب المحتملة وفرص النجاح والمخاطر والتقنية الأنسب. يختلف المسار حسب كل حالة.",
    ],
    "pma-consent": [
      "قرار مشترك",
      "الفهم قبل الموافقة",
      "يجب شرح الفوائد والمخاطر والبدائل والآجال وفرص النجاح.",
      "اطرحي أسئلتكِ واطلبي أرقامًا ملائمة لوضعكِ. تأتي الموافقة بعد التقييم الطبي وقبل تنظيم المحاولة.",
    ],
    "pma-lifestyle": [
      "ما قبل الحمل",
      "التحضير للحمل مع الفريق",
      "يمكن الحديث عن التغذية والتدخين والكحول والنشاط وحمض الفوليك قبل العلاج.",
      "التغذية المتوازنة، والإقلاع عن التدخين، وتجنّب الكحول استعدادًا للحمل، ومكمّل حمض الفوليك، أمور تُناقش مع مختصّتكِ.",
    ],
    "pma-addons": [
      "اليقظة",
      "الحذر مع العلاجات الإضافية",
      "كثير من «الإضافات» لم تثبت فائدتها لكل المريضات.",
      "قبل أي فحص أو علاج إضافي، اسألي عن مستوى الدليل والمخاطر والكلفة والفائدة المتوقعة في حالتكِ. تنصح الجمعية الأوروبية للإنجاب البشري بعدم الاستعمال الروتيني لكثير من الإضافات غير المؤكدة الفائدة.",
    ],
  },
  en: {
    "cycle-screening": [
      "Prevention",
      "Cervical screening",
      "How often depends on your age and history.",
      "In Tunisia, screening is advised from 25 to 65, by smear test or HPV test depending on your age and what is available near you. Your doctor, midwife or basic health centre adapts this schedule to your situation.",
    ],
    "cycle-hpv": [
      "Prevention",
      "HPV vaccination and screening",
      "Vaccination adds to prevention but does not replace screening.",
      "In Tunisia, the HPV vaccine has been part of the national schedule since April 2025: it is free for girls aged 12, at school or at the basic health centre. Even when vaccinated, a woman continues the recommended screening.",
    ],
    "cycle-estimates": [
      "Cycle",
      "Dates remain estimates",
      "The calendar helps you observe; it does not diagnose or provide contraception.",
      "Note unusual changes and bring them to your consultation. If you have severe pain, heavy bleeding, feel faint or are worried, seek medical advice quickly.",
    ],
    "pregnancy-first-visit": [
      "Check-ups",
      "First consultation before the end of the 3rd month",
      "It confirms your due date and organises your follow-up.",
      "This consultation, at the basic health centre or with your doctor or midwife, reviews your health, treatments, exposures and useful tests. Folic acid is prescribed until 12 weeks depending on your situation.",
    ],
    "pregnancy-monthly": [
      "Schedule",
      "Regular consultations",
      "The national programme includes at least 4 antenatal consultations and 3 ultrasounds.",
      "In Tunisia, the national perinatal programme includes at least 4 antenatal consultations and one ultrasound per trimester. The WHO recommends at least 8 contacts. Your team may suggest closer follow-up.",
    ],
    "pregnancy-preparation": [
      "Preparation",
      "Preparing for the birth with your team",
      "Questions, birth plan and going home are prepared together.",
      "Use your consultations and preparation sessions to share your needs and talk about the birth and the support you will have afterwards.",
    ],
    "pregnancy-warning": [
      "Safety",
      "Is a sign worrying you?",
      "Bleeding, severe pain or feeling faint need advice without delay.",
      "If you have bleeding, severe pain, leaking fluid, fever, unusual headaches, feel faint or your baby moves less, contact your maternity unit or emergency services. Do not wait for an answer from the app.",
    ],
    "pma-evaluation": [
      "Pathway",
      "A personalised medical assessment",
      "Tests come before choosing the fertility-treatment strategy.",
      "The clinical and laboratory team assesses your health, possible causes, chances of success, risks and the most suitable technique. The pathway varies for each situation.",
    ],
    "pma-consent": [
      "Shared decision",
      "Understand before you consent",
      "Benefits, risks, alternatives, timelines and chances of success must be explained.",
      "Ask your questions and request figures that fit your situation. Consent comes after the medical assessment, before the attempt is organised.",
    ],
    "pma-lifestyle": [
      "Before conception",
      "Preparing for pregnancy with your team",
      "Diet, smoking, alcohol, activity and folic acid can be discussed before treatment.",
      "A balanced diet, stopping smoking, avoiding alcohol when planning a pregnancy and folic acid supplements are to be discussed with your health professional.",
    ],
    "pma-addons": [
      "Caution",
      "Be careful with add-on treatments",
      "Many “add-ons” have not shown a benefit for every patient.",
      "Before any add-on test or treatment, ask about the level of evidence, risks, cost and expected benefit in your case. ESHRE advises against the routine use of many add-ons with uncertain benefit.",
    ],
  },
  aeb: {
    "cycle-screening": [
      "الوقاية",
      "الكشف على سرطان عنق الرحم",
      "قدّاش من مرّة يتعلّق بعمرك وسوابقك.",
      "في تونس، الكشف ينصحو بيه من 25 لـ 65 سنة، بالفروتي ولّا بتحليل الـ HPV حسب عمرك وشنوّة موجود قريب منك. الطبيب، القابلة ولّا مركز الصحّة الأساسية يظبطو الروزنامة هذي حسب حالتك.",
    ],
    "cycle-hpv": [
      "الوقاية",
      "تلقيح الـ HPV والكشف",
      "التلقيح يكمّل الوقاية أما ما يعوّضش الكشف.",
      "في تونس، تلقيح الـ HPV دخل للرزنامة الوطنية من أفريل 2025: بلاش للبنات في 12 سنة، في المدرسة ولّا في مركز الصحّة الأساسية. حتى كان ملقّحة، المرا تكمّل الكشف المنصوح بيه.",
    ],
    "cycle-estimates": [
      "الدورة",
      "التواريخ تبقى تقريبية",
      "الروزنامة تعاونك تلاحظ، موش تشخّص ولا تمنع الحمل.",
      "اكتبي التبديلات اللي موش عادية وجيبهم معاك للاستشارة. كان فمّا وجيعة قويّة، دم كثير، تعب ولّا قلق، اطلبي رأي طبيب بالزربة.",
    ],
    "pregnancy-first-visit": [
      "المتابعة",
      "أوّل استشارة قبل آخر الشهر الثالث",
      "تثبّت وقت الولادة وتنظّم برنامج المتابعة متاعك.",
      "الاستشارة هذي، في مركز الصحّة الأساسية ولّا عند الطبيب ولّا القابلة، تشوف صحّتك، الدواء، الحاجات اللي تعرّضتلهم والتحاليل اللي تنفع. حمض الفوليك يتكتب حتى لـ 12 جمعة حسب حالتك.",
    ],
    "pregnancy-monthly": [
      "الروزنامة",
      "استشارات منتظمة",
      "البرنامج الوطني فيه على الأقل 4 استشارات قبل الولادة و3 إيكوغرافيات.",
      "في تونس، البرنامج الوطني متاع الولادة فيه على الأقل 4 استشارات قبل الولادة وإيكوغرافي في كل ثلث. منظّمة الصحّة العالمية تنصح بـ 8 لقاءات على الأقل. الفريق متاعك ينجّم يقترح متابعة أقرب.",
    ],
    "pregnancy-preparation": [
      "التحضير",
      "حضّري للولادة مع الفريق",
      "الأسئلة، مشروع الولادة والروحة للدار يتحضّرو مع بعضكم.",
      "استعملي الاستشارات وحصص التحضير باش تقولي شنوّة تحتاجي وتحكي على الولادة والمساندة من بعد.",
    ],
    "pregnancy-warning": [
      "السلامة",
      "علامة قلقتك؟",
      "الدم، الوجيعة القويّة ولّا التعب لازمهم رأي من غير ما تستنّى.",
      "كان فمّا دم، وجيعة قويّة، خروج ماء، سخانة، وجيعة راس موش عادية، تعب ولّا البيبي يتحرّك أقل، عيّطي للماترنيتي ولّا للطوارئ. ما تستنّاش جواب من التطبيقة.",
    ],
    "pma-evaluation": [
      "المسار",
      "تقييم طبّي على قدّك",
      "التحاليل تجي قبل ما يختارو طريقة الإنجاب.",
      "الفريق الطبّي والبيولوجي يقيّم الصحّة، الأسباب المحتملة، فرص النجاح، المخاطر والتقنية الأنسب. المسار يتبدّل حسب كل حالة.",
    ],
    "pma-consent": [
      "قرار مع بعضكم",
      "افهم قبل ما توافق",
      "لازم يفسّرولك الفوايد، المخاطر، البدائل، الآجال وفرص النجاح.",
      "اسألي الأسئلة متاعك واطلبي أرقام تناسب حالتك. الموافقة تجي بعد التقييم الطبّي، قبل ما تتنظّم المحاولة.",
    ],
    "pma-lifestyle": [
      "قبل الحمل",
      "حضّري للحمل مع الفريق",
      "الماكلة، الدخان، الكحول، الحركة وحمض الفوليك ينجّمو يتحكاو قبل الدواء.",
      "ماكلة متوازنة، تبطيل الدخان، ما تشربش كحول باش تحضّري للحمل، وحمض الفوليك، حاجات تتحكى مع المختصّة متاعك.",
    ],
    "pma-addons": [
      "انتباه",
      "رد بالك من العلاجات الزايدة",
      "برشا «زيادات» ما ثبتتش فايدتهم لكل المريضات.",
      "قبل أي تحليل ولّا دواء زايد، اسألي على مستوى الدليل، المخاطر، السوم والفايدة المتوقّعة في حالتك. الجمعية الأوروبية للإنجاب تنصح باش ما يستعملوش برشا زيادات فايدتهم موش مضمونة بصفة روتينية.",
    ],
  },
};
