import { LANGUAGE, type Language } from "../core";

/**
 * Mission texts in the other languages (AI-assisted, to be reviewed with the
 * education contents). Keyed by mission slug; French comes from the server.
 * A quiz keeps the order of its questions and choices: answers are checked by
 * index on the server, so only the wording changes.
 */
type Quiz = [question: string, choices: string[]][];
type Entry = [title: string, objective: string, completion?: string | Quiz];
type OtherLanguage = Exclude<Language, "fr">;

export const MISSION_TEXTS: Record<OtherLanguage, Record<string, Entry>> = {
  en: {
    "breast-awareness": [
      "Knowing the normal changes in your breasts",
      "Know which changes are usual and which to have checked, without mistaking this attention for screening.",
    ],
    "vaginal-discharge": [
      "Normal vaginal discharge",
      "Tell normal discharge apart from discharge that needs a doctor.",
    ],
    "discover-ovulation": [
      "Discovering ovulation",
      "Understand ovulation and the fertile window, and why a calendar is not contraception.",
      [
        ["About how long before the next period does ovulation happen?", ["2 days", "14 days", "28 days"]],
        ["Is an ovulation calendar a reliable method of contraception?", ["Yes", "No"]],
      ],
    ],
    "when-to-consult": [
      "Knowing when to see a doctor",
      "Recognise situations that need prompt advice and those that call for an appointment.",
    ],
    "record-period": [
      "Note your period, if you wish",
      "Discover why tracking your cycle helps. The date stays on your phone and is never sent.",
      "I noted my period in the calendar, or I chose not to today.",
    ],
    "cycle-variations": ["Variations in the cycle", "Understand what makes a cycle vary and when to talk about it."],
    "menstrual-pain": ["Understanding period pain", "Know why periods can hurt and when pain should be assessed."],
    "discover-pms": ["Premenstrual syndrome", "Recognise premenstrual symptoms and what can help."],
    "first-periods": ["First periods", "Know what to expect and who to ask."],
    "mood-checkin": [
      "Checking in with yourself",
      "Take a minute for yourself. Your mood stays private, on your phone.",
      "I took a minute to check in on my mood.",
    ],
    "stress-levels": ["Recognising your stress level", "Spot the signs of prolonged stress and ways to ease it."],
    "breathing-exercise": [
      "A breathing exercise",
      "Try slow breathing for two minutes.",
      "I did the breathing exercise.",
    ],
    relaxation: ["Relaxation techniques", "Discover simple techniques to release tension."],
    "hpv-vaccination": [
      "HPV vaccination",
      "Understand what the HPV vaccine is for and who it is recommended for.",
      [
        ["Does the HPV vaccine replace cervical screening?", ["Yes", "No"]],
        ["When is the vaccine most effective?", ["Before first sexual contact", "After age 50"]],
      ],
    ],
    "cervical-screening": ["Cervical cancer screening", "Know how screening works and how often it is recommended."],
    "warning-signs": ["Signs that should make you see a doctor", "Know the gynaecological signs that should not wait."],
    "consultation-questions": [
      "Preparing your questions",
      "Prepare a gynaecology appointment calmly.",
      "I wrote down my questions for my next appointment.",
    ],
    hydration: ["Staying hydrated", "Know the hydration guidelines."],
    "physical-activity": ["Moving every day", "Discover WHO's physical activity guidelines."],
    "sleep-hygiene": ["Looking after your sleep", "Adopt habits that help you sleep."],
    "balanced-nutrition": ["A balanced diet", "Discover simple guidelines, without guilt."],
    contraception: ["Methods of contraception", "Know the main families of contraception and emergency contraception."],
    "fertility-education": ["Understanding fertility", "Know how fertility changes and when to see a doctor."],
    preconception: ["Preparing for pregnancy", "Know the useful steps before a pregnancy, including folic acid."],
    "pregnancy-education": ["How pregnancy care works", "Discover antenatal care before planning a pregnancy."],
    "menopause-education": ["Menopause in a few words", "Tell perimenopause, menopause and postmenopause apart."],
    "pregnancy-changes": ["Body changes during pregnancy", "Understand the physiological changes of pregnancy."],
    "fetal-development": [
      "Discovering your baby's development",
      "Understand gestational age, embryonic age and the main stages of development.",
    ],
    "prenatal-exams": ["Antenatal tests", "Know what the consultations, ultrasounds and tests offered are for."],
    "pregnancy-warning-signs": [
      "Warning signs in pregnancy",
      "Know which signs mean calling the maternity unit without waiting.",
      [
        [
          "Your baby is moving less than usual. What should you do?",
          ["Wait until tomorrow", "Call the maternity unit straight away"],
        ],
        ["Bleeding during pregnancy…", ["should always be reported quickly", "is always normal"]],
      ],
    ],
    "childbirth-preparation": [
      "Preparing for the birth",
      "Know about birth preparation and the signs for going to the maternity unit.",
    ],
    "breastfeeding-information": [
      "Learning about feeding your baby",
      "Discover the options for feeding your baby, to decide freely.",
    ],
    "postpartum-preparation": [
      "Preparing for after the birth",
      "Plan the organisation and the postpartum warning signs.",
    ],
    "postpartum-recovery": [
      "Recovery after giving birth",
      "Understand physical recovery, lochia and the postnatal visit.",
    ],
    "pelvic-floor": [
      "Pelvic floor rehabilitation",
      "Understand the role of the pelvic floor and why rehabilitation helps.",
    ],
    "postpartum-mood": [
      "Looking after your mood",
      "Take a moment for yourself. Your notes stay private.",
      "I took a moment to check in on my mood.",
    ],
    "baby-blues-ppd": [
      "Baby blues and postnatal depression",
      "Tell the baby blues from postnatal depression and know where to find help.",
    ],
    "infant-feeding": ["Feeding your baby", "Find support, whether you breastfeed, bottle-feed or both."],
    "postpartum-warning-signs": [
      "Warning signs after giving birth",
      "Recognise the complications that mean calling emergency services.",
      [
        [
          "Soaking a pad in less than an hour, several weeks after the birth:",
          ["it is normal", "call emergency services"],
        ],
        ["Thoughts of harming yourself after the birth:", ["ask for help immediately", "wait for it to pass"]],
      ],
    ],
    "perimenopause-hormones": ["Understanding the hormonal changes", "Understand what happens during perimenopause."],
    "track-menstrual-irregularity": [
      "Following irregular periods",
      "Note your periods to talk about them with your doctor. The dates stay on your phone.",
      "I updated my period tracking, or I chose not to.",
    ],
    "record-hot-flashes": [
      "Noting your hot flushes",
      "Keep a record to talk about at your appointment. Your notes stay private.",
      "I noted my hot flushes in my journal.",
    ],
    "sleep-management": ["Sleeping better during the transition", "Discover strategies for more restful sleep."],
    "perimenopause-treatments": ["Care options", "Know the existing options, to discuss with a doctor."],
    "bone-health": [
      "Looking after your bones",
      "Understand bone health after menopause.",
      [
        ["Which activity helps protect the bones?", ["Walking and muscle strengthening", "Complete rest"]],
        ["Who decides on a bone density scan?", ["Your doctor, based on your risk factors", "Nobody, it is useless"]],
      ],
    ],
    "cardiovascular-prevention": ["Protecting your heart", "Discover cardiovascular prevention after menopause."],
    "track-genitourinary-symptoms": [
      "Noting your genitourinary symptoms",
      "Keep a record to talk about it, without taboo. Your notes stay private.",
      "I filled in my menopause journal.",
    ],
    "sexual-wellness": ["Intimate life and menopause", "Discover resources about intimate life, if you wish."],
    "menopause-treatments": [
      "Menopause treatment options",
      "Know the existing options and why they are decided in consultation.",
    ],
    "menopause-consultation": [
      "Preparing a consultation",
      "Prepare your summary and questions for your gynaecologist.",
      "I prepared my questions or my summary for my appointment.",
    ],
  },
  ar: {
    "breast-awareness": [
      "معرفة التغيّرات الطبيعية للثديين",
      "معرفة التغيّرات المعتادة وتلك التي يجب فحصها، دون الخلط بين هذا الانتباه والكشف.",
    ],
    "vaginal-discharge": ["الإفرازات المهبلية الطبيعية", "التمييز بين الإفرازات الطبيعية وتلك التي تستدعي الاستشارة."],
    "discover-ovulation": [
      "اكتشاف الإباضة",
      "فهم الإباضة وفترة الخصوبة، ولماذا لا تُعدّ الرزنامة وسيلة لمنع الحمل.",
      [
        ["كم من الوقت تقريبًا قبل الحيض التالي تحدث الإباضة؟", ["يومان", "14 يومًا", "28 يومًا"]],
        ["هل رزنامة الإباضة وسيلة موثوقة لمنع الحمل؟", ["نعم", "لا"]],
      ],
    ],
    "when-to-consult": ["متى يجب الاستشارة", "التعرّف على الحالات التي تستدعي رأيًا سريعًا وتلك التي تستدعي موعدًا."],
    "record-period": [
      "سجّلي حيضكِ، إن رغبتِ",
      "اكتشفي فائدة متابعة دورتكِ. يبقى التاريخ على هاتفكِ ولا يُرسل أبدًا.",
      "سجّلتُ حيضي في الرزنامة، أو اخترتُ ألّا أفعل اليوم.",
    ],
    "cycle-variations": ["تغيّرات الدورة", "فهم ما يغيّر الدورة ومتى يجب الحديث عن ذلك."],
    "menstrual-pain": ["فهم آلام الحيض", "معرفة لماذا قد يكون الحيض مؤلمًا ومتى يجب تقييم الألم."],
    "discover-pms": ["متلازمة ما قبل الحيض", "التعرّف على أعراض ما قبل الحيض وما قد يساعد."],
    "first-periods": ["الحيض الأول", "معرفة ما يُتوقّع ولمن تُطرح الأسئلة."],
    "mood-checkin": ["الاطمئنان على نفسكِ", "خذي دقيقة لنفسكِ. يبقى مزاجكِ خاصًا، على هاتفكِ.", "أخذتُ دقيقة لتقييم مزاجي."],
    "stress-levels": ["التعرّف على مستوى توتّركِ", "التعرّف على علامات التوتّر المطوّل وطرق تهدئته."],
    "breathing-exercise": ["تمرين تنفّس", "تجربة التنفّس البطيء لمدة دقيقتين.", "قمتُ بتمرين التنفّس."],
    relaxation: ["تقنيات الاسترخاء", "اكتشاف تقنيات بسيطة لتخفيف التوتّر."],
    "hpv-vaccination": [
      "التلقيح ضد HPV",
      "فهم فائدة لقاح HPV ولمن يُنصح به.",
      [
        ["هل يعوّض لقاح HPV الكشف عن سرطان عنق الرحم؟", ["نعم", "لا"]],
        ["متى يكون اللقاح أكثر فعالية؟", ["قبل أول علاقة جنسية", "بعد سن 50"]],
      ],
    ],
    "cervical-screening": ["الكشف عن سرطان عنق الرحم", "معرفة كيف يتمّ الكشف وبأي وتيرة يُنصح به."],
    "warning-signs": ["العلامات التي تستدعي الاستشارة", "معرفة العلامات النسائية التي لا يجب أن تنتظر."],
    "consultation-questions": ["تحضير أسئلتكِ", "تحضير استشارة نسائية بهدوء.", "كتبتُ أسئلتي لاستشارتي القادمة."],
    hydration: ["الترطيب الجيد", "معرفة معالم الترطيب."],
    "physical-activity": ["الحركة اليومية", "اكتشاف معالم النشاط البدني لمنظمة الصحة العالمية."],
    "sleep-hygiene": ["العناية بنومكِ", "تبنّي عادات تساعد على النوم."],
    "balanced-nutrition": ["تغذية متوازنة", "اكتشاف معالم بسيطة، دون شعور بالذنب."],
    contraception: ["وسائل منع الحمل", "معرفة العائلات الكبرى لوسائل منع الحمل ومنع الحمل الطارئ."],
    "fertility-education": ["فهم الخصوبة", "معرفة كيف تتطوّر الخصوبة ومتى تجب الاستشارة."],
    preconception: ["التحضير للحمل", "معرفة الخطوات المفيدة قبل الحمل، ومنها حمض الفوليك."],
    "pregnancy-education": ["كيف تتمّ متابعة الحمل", "اكتشاف متابعة ما قبل الولادة قبل مشروع الحمل."],
    "menopause-education": ["الإياس في كلمات", "التمييز بين ما حول الإياس والإياس وما بعد الإياس."],
    "pregnancy-changes": ["تغيّرات الجسم أثناء الحمل", "فهم التغيّرات الفيزيولوجية للحمل."],
    "fetal-development": ["اكتشاف نموّ الجنين", "فهم عمر الحمل والعمر الجنيني والمراحل الكبرى للنموّ."],
    "prenatal-exams": ["فحوصات ما قبل الولادة", "معرفة فائدة الاستشارات والتصوير والفحوصات المقترحة."],
    "pregnancy-warning-signs": [
      "علامات الخطر أثناء الحمل",
      "معرفة العلامات التي تستوجب الاتصال بقسم الولادة دون انتظار.",
      [
        ["طفلكِ يتحرّك أقل من المعتاد. ماذا تفعلين؟", ["أنتظر حتى الغد", "أتصل بقسم الولادة دون انتظار"]],
        ["النزيف أثناء الحمل…", ["يجب دائمًا الإبلاغ عنه بسرعة", "طبيعي دائمًا"]],
      ],
    ],
    "childbirth-preparation": ["التحضير للولادة", "معرفة التحضير للولادة ومعالم الذهاب إلى قسم الولادة."],
    "breastfeeding-information": ["التعرّف على تغذية الطفل", "اكتشاف خيارات تغذية الطفل، للقرار بحرّية."],
    "postpartum-preparation": ["التحضير لما بعد الولادة", "التخطيط للتنظيم ولعلامات الخطر بعد الولادة."],
    "postpartum-recovery": ["التعافي بعد الولادة", "فهم التعافي الجسدي ودم النفاس وزيارة ما بعد الولادة."],
    "pelvic-floor": ["إعادة تأهيل عضلات قاع الحوض", "فهم دور عضلات قاع الحوض وفائدة إعادة التأهيل."],
    "postpartum-mood": ["العناية بمعنوياتكِ", "خذي لحظة لنفسكِ. ملاحظاتكِ تبقى خاصة.", "أخذتُ لحظة لتقييم معنوياتي."],
    "baby-blues-ppd": [
      "الكآبة النفاسية واكتئاب ما بعد الولادة",
      "التمييز بين الكآبة النفاسية واكتئاب ما بعد الولادة ومعرفة أين تجدين المساعدة.",
    ],
    "infant-feeding": ["تغذية طفلكِ", "إيجاد الدعم، سواء كنتِ ترضعين أو تستعملين الرضّاعة أو الاثنتين."],
    "postpartum-warning-signs": [
      "علامات الخطر بعد الولادة",
      "التعرّف على المضاعفات التي تستوجب الاتصال بالطوارئ.",
      [
        ["امتلاء فوطة في أقل من ساعة، بعد عدة أسابيع من الولادة:", ["هذا طبيعي", "يجب الاتصال بالطوارئ"]],
        ["أفكار إيذاء النفس بعد الولادة:", ["يجب طلب المساعدة فورًا", "يجب الانتظار حتى تزول"]],
      ],
    ],
    "perimenopause-hormones": ["فهم التغيّرات الهرمونية", "فهم ما يحدث خلال ما حول الإياس."],
    "track-menstrual-irregularity": [
      "متابعة عدم انتظام حيضكِ",
      "سجّلي حيضكِ للحديث عنه مع طبيبكِ. تبقى التواريخ على هاتفكِ.",
      "حدّثتُ متابعة حيضي، أو اخترتُ ألّا أفعل.",
    ],
    "record-hot-flashes": [
      "تسجيل الهبّات الحرارية",
      "احتفظي بأثر للحديث عنه في الاستشارة. ملاحظاتكِ تبقى خاصة.",
      "سجّلتُ الهبّات الحرارية في مذكّرتي.",
    ],
    "sleep-management": ["نوم أفضل خلال المرحلة الانتقالية", "اكتشاف استراتيجيات لنوم أكثر راحة."],
    "perimenopause-treatments": ["خيارات التكفّل", "معرفة الخيارات المتوفّرة، لمناقشتها مع طبيب."],
    "bone-health": [
      "العناية بعظامكِ",
      "فهم صحة العظام بعد الإياس.",
      [
        ["أي نشاط يساعد على حماية العظام؟", ["المشي وتقوية العضلات", "الراحة التامة"]],
        ["من يقرّر قياس كثافة العظام؟", ["طبيبكِ، حسب عوامل الخطر لديكِ", "لا أحد، فهو غير مفيد"]],
      ],
    ],
    "cardiovascular-prevention": ["حماية قلبكِ", "اكتشاف الوقاية من أمراض القلب والشرايين بعد الإياس."],
    "track-genitourinary-symptoms": [
      "تسجيل الأعراض البولية التناسلية",
      "احتفظي بأثر للحديث عنها، دون حرج. ملاحظاتكِ تبقى خاصة.",
      "أكملتُ مذكّرة الإياس.",
    ],
    "sexual-wellness": ["الحياة الحميمة والإياس", "اكتشاف موارد حول الحياة الحميمة، إن رغبتِ."],
    "menopause-treatments": ["خيارات علاج الإياس", "معرفة الخيارات المتوفّرة ولماذا تُقرَّر في الاستشارة."],
    "menopause-consultation": [
      "تحضير استشارة",
      "تحضير ملخّصكِ وأسئلتكِ لطبيبتكِ النسائية.",
      "حضّرتُ أسئلتي أو ملخّصي للاستشارة.",
    ],
  },
  aeb: {
    "breast-awareness": [
      "اعرفي التبديلات العادية في البزّولة",
      "اعرفي شنوّة التبديلات العادية وشنوّة لازم يتفحص، من غير ما تخلطي بين الانتباه هذا والكشف.",
    ],
    "vaginal-discharge": ["الإفرازات المهبلية العادية", "فرّقي بين الإفرازات العادية واللي لازمها طبيب."],
    "discover-ovulation": [
      "اكتشفي الإباضة",
      "افهمي الإباضة ووقت الخصوبة، وعلاش الرزنامة موش وسيلة منع حمل.",
      [
        ["قدّاش تقريبًا قبل العادة الجاية تصير الإباضة؟", ["يومين", "14 نهار", "28 نهار"]],
        ["رزنامة الإباضة وسيلة منع حمل تنجّم تعوّل عليها؟", ["إيه", "لا"]],
      ],
    ],
    "when-to-consult": ["اعرف وقتاش تمشي للطبيب", "اعرفي الحالات اللي لازمها رأي بالزربة واللي لازمها موعد."],
    "record-period": [
      "اكتبي العادة متاعك، كان تحب",
      "اكتشفي فايدة تتبّع الدورة. التاريخ يبقى في تليفونك وعمرو ما يتبعث.",
      "كتبت العادة في الرزنامة، ولّا اخترت ما نكتبش اليوم.",
    ],
    "cycle-variations": ["تبديلات الدورة", "افهمي شنوّة يبدّل الدورة ووقتاش تحكي عليه."],
    "menstrual-pain": ["افهمي وجيعة العادة", "اعرفي علاش العادة توجع ووقتاش الوجيعة لازمها تقييم."],
    "discover-pms": ["متلازمة قبل العادة", "اعرفي أعراض قبل العادة وشنوّة يعاون."],
    "first-periods": ["أوّل عادة", "اعرفي شنوّة تستنّى ولمن تسأل."],
    "mood-checkin": [
      "اسأل على روحك",
      "خوذي دقيقة لروحك. المزاج متاعك يبقى خاص، في تليفونك.",
      "خذيت دقيقة باش نشوف المزاج متاعي.",
    ],
    "stress-levels": ["اعرف قدّاش إنتي مقلّقة", "اعرفي علامات القلق اللي طوّل وكيفاش تهدّيه."],
    "breathing-exercise": ["تمرين تنفّس", "جرّبي التنفّس بالشويّة دقيقتين.", "عملت تمرين التنفّس."],
    relaxation: ["تقنيات باش ترتاح", "اكتشفي تقنيات ساهلة تنحّي الضغط."],
    "hpv-vaccination": [
      "التلقيح ضدّ HPV",
      "افهمي شنوّة فايدة تلقيح HPV ولشكون منصوح بيه.",
      [
        ["تلقيح HPV يعوّض الكشف على عنق الرحم؟", ["إيه", "لا"]],
        ["وقتاش التلقيح ينفع أكثر؟", ["قبل أوّل علاقة", "بعد 50 سنة"]],
      ],
    ],
    "cervical-screening": ["الكشف على سرطان عنق الرحم", "اعرفي كيفاش يصير الكشف وقدّاش من مرّة منصوح بيه."],
    "warning-signs": ["العلامات اللي لازمها طبيب", "اعرفي العلامات النسائية اللي ما تستنّاش."],
    "consultation-questions": ["حضّري أسئلتك", "حضّري استشارة نسائية بالراحة.", "كتبت أسئلتي للاستشارة الجاية."],
    hydration: ["اشرب الماء مليح", "اعرفي معالم شرب الماء."],
    "physical-activity": ["تحرّك كل يوم", "اكتشفي معالم الحركة متاع منظّمة الصحّة العالمية."],
    "sleep-hygiene": ["اعتني بالنوم متاعك", "خوذي عادات تعاون على النوم."],
    "balanced-nutrition": ["ماكلة متوازنة", "اكتشفي معالم ساهلة، من غير إحساس بالذنب."],
    contraception: ["وسائل منع الحمل", "اعرفي العايلات الكبار متاع منع الحمل ومنع الحمل المستعجل."],
    "fertility-education": ["افهمي الخصوبة", "اعرفي كيفاش تتبدّل الخصوبة ووقتاش تمشي للطبيب."],
    preconception: ["حضّري للحمل", "اعرفي الخطوات اللي تنفع قبل الحمل، منها حمض الفوليك."],
    "pregnancy-education": ["كيفاش تصير متابعة الحمل", "اكتشفي المتابعة قبل الولادة قبل مشروع الحمل."],
    "menopause-education": ["انقطاع العادة في كلمتين", "فرّقي بين قبل انقطاع العادة، انقطاع العادة وما بعدو."],
    "pregnancy-changes": ["تبديلات البدن في الحمل", "افهمي التبديلات الطبيعية متاع الحمل."],
    "fetal-development": ["اكتشفي كبران البيبي", "افهمي عمر الحمل، عمر الجنين والمراحل الكبار متاع الكبران."],
    "prenatal-exams": ["فحوصات قبل الولادة", "اعرفي فايدة الاستشارات، الإيكوغرافي والفحوصات المقترحة."],
    "pregnancy-warning-signs": [
      "علامات الخطر في الحمل",
      "اعرفي العلامات اللي لازمك تعيّطي فيها للماترنيتي من غير ما تستنّى.",
      [
        ["البيبي يتحرّك أقل من العادة. شنوّة تعمل؟", ["نستنّى لغدوة", "نعيّط للماترنيتي من غير ما نستنّى"]],
        ["الدم في الحمل…", ["لازم ديما يتقال بالزربة", "ديما عادي"]],
      ],
    ],
    "childbirth-preparation": ["حضّري للولادة", "اعرفي التحضير للولادة ووقتاش تمشي للماترنيتي."],
    "breastfeeding-information": ["تعرّفي على ماكلة البيبي", "اكتشفي الخيارات باش توكّل البيبي، وقرّري بحرّية."],
    "postpartum-preparation": ["حضّري لما بعد الولادة", "خمّمي من قبل في التنظيم وفي علامات الخطر بعد الولادة."],
    "postpartum-recovery": ["الراحة بعد الولادة", "افهمي كيفاش البدن يرتاح، دم النفاس والزيارة بعد الولادة."],
    "pelvic-floor": ["إعادة تأهيل العجان", "افهمي دور العجان وفايدة إعادة التأهيل."],
    "postpartum-mood": [
      "اعتني بالمورال متاعك",
      "خوذي لحظة لروحك. الملاحظات متاعك يبقاو خاصّين.",
      "خذيت لحظة باش نشوف المورال متاعي.",
    ],
    "baby-blues-ppd": [
      "البيبي بلوز واكتئاب بعد الولادة",
      "فرّقي بين البيبي بلوز واكتئاب بعد الولادة واعرفي وين تلقى المعاونة.",
    ],
    "infant-feeding": ["وكّل البيبي", "لقى الدعم، سواء ترضعي، تعطي البيبرون ولّا الزوز."],
    "postpartum-warning-signs": [
      "علامات الخطر بعد الولادة",
      "اعرفي المضاعفات اللي لازمك تعيّطي فيها للطوارئ.",
      [
        ["فوطة تتعبّى في أقل من ساعة، برشا جمعات بعد الولادة:", ["عادي", "لازم تعيّطي للطوارئ"]],
        ["أفكار إنّك تأذي روحك بعد الولادة:", ["لازم تطلبي المعاونة طول", "لازم تستنّى لين تتعدّى"]],
      ],
    ],
    "perimenopause-hormones": ["افهمي تبديلات الهرمونات", "افهمي شنوّة يصير قبل انقطاع العادة."],
    "track-menstrual-irregularity": [
      "تتبّعي العادة كي ما تولّيش منتظمة",
      "اكتبي العادة متاعك باش تحكي عليها مع الطبيب. التواريخ يبقاو في تليفونك.",
      "حدّثت تتبّع العادة متاعي، ولّا اخترت ما نعملش.",
    ],
    "record-hot-flashes": [
      "اكتبي السخانة الفجئية",
      "خلّي أثر باش تحكي عليه في الاستشارة. الملاحظات متاعك يبقاو خاصّين.",
      "كتبت السخانة الفجئية في الكرّاس متاعي.",
    ],
    "sleep-management": ["رقاد أحسن في المرحلة الانتقالية", "اكتشفي طرق لنوم أكثر راحة."],
    "perimenopause-treatments": ["خيارات التكفّل", "اعرفي الخيارات الموجودة، باش تحكي عليها مع طبيب."],
    "bone-health": [
      "اعتني بعظامك",
      "افهمي صحّة العظام بعد انقطاع العادة.",
      [
        ["شنوّة الحركة اللي تعاون تحمي العظام؟", ["المشي وتقوية العضلات", "الراحة الكاملة"]],
        ["شكون يقرّر قياس كثافة العظام؟", ["الطبيب متاعك، حسب عوامل الخطر عندك", "حتى حد، ما ينفعش"]],
      ],
    ],
    "cardiovascular-prevention": ["احمي قلبك", "اكتشفي الوقاية من أمراض القلب بعد انقطاع العادة."],
    "track-genitourinary-symptoms": [
      "اكتبي أعراض البول والمهبل",
      "خلّي أثر باش تحكي عليه، من غير حشمة. الملاحظات متاعك يبقاو خاصّين.",
      "كمّلت كرّاس انقطاع العادة.",
    ],
    "sexual-wellness": ["الحياة الحميمة وانقطاع العادة", "اكتشفي معلومات على الحياة الحميمة، كان تحب."],
    "menopause-treatments": ["خيارات علاج انقطاع العادة", "اعرفي الخيارات الموجودة وعلاش تتقرّر في الاستشارة."],
    "menopause-consultation": [
      "حضّري استشارة",
      "حضّري الملخّص والأسئلة متاعك للطبيبة النسائية.",
      "حضّرت أسئلتي ولّا الملخّص متاعي للاستشارة.",
    ],
  },
};

/** The mission in the interface language (French or an unknown slug: unchanged). */
type LocalizableMission = {
  slug: string;
  title: string;
  objective: string;
  completion:
    | { type: "read" }
    | { type: "self_report"; prompt: string }
    | { type: "quiz"; questions: { question: string; choices: string[] }[] };
};

export function localizeMission<M extends LocalizableMission>(mission: M): M {
  if (LANGUAGE === "fr") return mission;
  const entry = MISSION_TEXTS[LANGUAGE][mission.slug];
  if (!entry) return mission;
  const [title, objective, extra] = entry;
  const completion = mission.completion;
  let localized = completion;
  if (completion.type === "self_report" && typeof extra === "string") {
    localized = { ...completion, prompt: extra };
  } else if (completion.type === "quiz" && Array.isArray(extra)) {
    localized = {
      ...completion,
      questions: completion.questions.map((question, index) => {
        const translated = extra[index];
        return translated && translated[1].length === question.choices.length
          ? { ...question, question: translated[0], choices: translated[1] }
          : question;
      }),
    };
  }
  return { ...mission, title, objective, completion: localized } as M;
}
