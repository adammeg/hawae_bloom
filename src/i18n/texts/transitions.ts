import { defineTexts } from "../core";

/** Questions that propose a change of care journey (late period, assisted-reproduction result, birth, menopause). */
export const tTransitions = defineTexts({
  fr: {
    termLine: "Terme (41 SA) : {date}.",
    landmarkLine: "Accouchement envisagé vers {weeks} SA, le {date}. Votre équipe fixe la date.",
    landmarkRange:
      "Accouchement envisagé entre {from} et {to} SA, du {fromDate} au {toDate}. Votre équipe fixe la date.",
    situationLabel: "SITUATION INDIQUÉE PAR MON ÉQUIPE (FACULTATIF)",
    situationText:
      "Certaines situations font avancer la date d’accouchement envisagée. Choisissez seulement ce que votre équipe vous a dit : cette information reste sur votre téléphone.",
    situation_standard: "Grossesse sans particularité",
    situation_gdm_diet: "Diabète gestationnel sous régime",
    situation_gdm_insulin: "Diabète gestationnel sous insuline",
    situation_fgr: "Retard de croissance du bébé",
    situationNote:
      "Repère habituel : 41 SA sans particularité, 40 SA sous régime, 39 SA sous insuline, 37 à 38 SA en cas de retard de croissance.",
    lateTitle: "Vos règles ont {days} jours de retard",
    lateText:
      "Elles étaient attendues vers le {date}. Un retard a souvent une cause banale (stress, voyage, allaitement, maladie). Si une grossesse est possible, un test peut vous aider.",
    latePrivacy: "Cette question n’apparaît que dans l’app, jamais dans une notification.",
    periodCame: "Mes règles sont arrivées",
    testPositive: "Mon test est positif",
    notNow: "Pas maintenant",
    pregnancyConfirm:
      "Le suivi de grossesse sera daté à partir de vos dernières règles du {date}. Vous pourrez le corriger avec la date donnée par votre médecin ou votre sage-femme.",
    startPregnancy: "Passer au suivi de grossesse",
    cancel: "Annuler",
    expectedLabel: "RÈGLES ATTENDUES LE",
    daysLate: "{days} jours de retard",
    pausedLabel: "VOS PROCHAINES RÈGLES",
    pausedTitle: "Pas de prévision pour l’instant",
    pausedText:
      "Après une grossesse, le cycle met du temps à reprendre. Notez le premier jour de vos prochaines règles pour relancer les prévisions.",
    pausedLink: "Noter mes règles",
    pmaTitle: "Avez-vous le résultat de votre prise de sang ?",
    pmaText: "Prenez le temps qu’il vous faut. Votre réponse reste sur votre téléphone.",
    pmaPositive: "Résultat positif",
    pmaNegative: "Résultat négatif",
    later: "Plus tard",
    pmaPositiveConfirm:
      "Le suivi de grossesse va s’ouvrir. Indiquez-y la date du transfert ou de l’insémination pour dater la grossesse.",
    pmaNegativeTitle: "Nous sommes avec vous",
    pmaNegativeText:
      "Un résultat négatif est une épreuve. Votre équipe fera le point avec vous sur la suite. En parler à un proche ou à un psychologue peut aider.",
    close: "Fermer",
    birthTitle: "Votre bébé est-il né ?",
    birthText:
      "Le suivi indique plus de 42 semaines d’aménorrhée. Si votre bébé est né, indiquez-le pour passer au suivi post-partum. Sinon, vérifiez la datation avec votre maternité.",
    birthYes: "Indiquer la naissance",
    checkDating: "Corriger la datation",
    menopauseTitle: "Aucunes règles notées depuis 12 mois",
    menopauseText:
      "La ménopause se confirme après 12 mois sans règles. Voulez-vous passer au parcours ménopause ? À partir de maintenant, tout saignement doit être signalé à votre médecin.",
    menopauseYes: "Passer au parcours ménopause",
    noThanks: "Non merci",
    latePromptTitle: "Question en cas de retard de règles",
    latePromptText:
      "Après 7 jours de retard, l’accueil vous propose de noter vos règles ou de passer au suivi de grossesse. Jamais dans une notification.",
  },
  ar: {
    termLine: "موعد الولادة (41 أسبوعًا): {date}.",
    landmarkLine: "الولادة متوقّعة في حدود الأسبوع {weeks}، يوم {date}. يحدّد فريقكِ الموعد.",
    landmarkRange: "الولادة متوقّعة بين الأسبوع {from} والأسبوع {to}، من {fromDate} إلى {toDate}. يحدّد فريقكِ الموعد.",
    situationLabel: "وضعية أشار إليها فريقي (اختياري)",
    situationText: "بعض الوضعيات تقدّم موعد الولادة المتوقّع. اختاري فقط ما قاله لكِ فريقكِ: تبقى هذه المعلومة على هاتفكِ.",
    situation_standard: "حمل دون خصوصية",
    situation_gdm_diet: "سكري الحمل مع حمية",
    situation_gdm_insulin: "سكري الحمل مع الأنسولين",
    situation_fgr: "تأخّر نموّ الجنين",
    situationNote: "المرجع المعتاد: 41 أسبوعًا دون خصوصية، 40 مع الحمية، 39 مع الأنسولين، من 37 إلى 38 عند تأخّر النموّ.",
    lateTitle: "تأخّرت دورتكِ {days} يومًا",
    lateText:
      "كانت متوقّعة في حدود {date}. للتأخّر غالبًا سبب بسيط (ضغط، سفر، رضاعة، مرض). إذا كان الحمل ممكنًا، قد يساعدكِ اختبار.",
    latePrivacy: "يظهر هذا السؤال داخل التطبيق فقط، وليس في إشعار أبدًا.",
    periodCame: "جاءت دورتي",
    testPositive: "اختباري إيجابي",
    notNow: "ليس الآن",
    pregnancyConfirm:
      "ستُحسب متابعة الحمل انطلاقًا من آخر دورة لكِ بتاريخ {date}. يمكنكِ تصحيحها بالتاريخ الذي يحدّده طبيبكِ أو قابلتكِ.",
    startPregnancy: "الانتقال إلى متابعة الحمل",
    cancel: "إلغاء",
    expectedLabel: "الدورة متوقّعة في",
    daysLate: "تأخّر {days} يومًا",
    pausedLabel: "دورتكِ القادمة",
    pausedTitle: "لا توقّع في الوقت الحالي",
    pausedText: "بعد الحمل، تحتاج الدورة إلى وقت لتعود. سجّلي أول يوم من دورتكِ القادمة لاستئناف التوقّعات.",
    pausedLink: "تسجيل دورتي",
    pmaTitle: "هل حصلتِ على نتيجة تحليل الدم؟",
    pmaText: "خذي الوقت الذي تحتاجينه. تبقى إجابتكِ على هاتفكِ.",
    pmaPositive: "نتيجة إيجابية",
    pmaNegative: "نتيجة سلبية",
    later: "لاحقًا",
    pmaPositiveConfirm: "ستُفتح متابعة الحمل. أدخلي فيها تاريخ النقل أو التلقيح لحساب عمر الحمل.",
    pmaNegativeTitle: "نحن معكِ",
    pmaNegativeText:
      "النتيجة السلبية تجربة صعبة. سيراجع فريقكِ معكِ الخطوات القادمة. قد يساعدكِ الحديث مع شخص قريب أو مع أخصّائي نفسي.",
    close: "إغلاق",
    birthTitle: "هل وُلد طفلكِ؟",
    birthText:
      "تُظهر المتابعة أكثر من 42 أسبوعًا من انقطاع الطمث. إذا وُلد طفلكِ، أشيري إلى ذلك للانتقال إلى متابعة ما بعد الولادة. وإلا، تحقّقي من التأريخ مع قسم الولادة.",
    birthYes: "تسجيل الولادة",
    checkDating: "تصحيح التأريخ",
    menopauseTitle: "لم تُسجَّل أي دورة منذ 12 شهرًا",
    menopauseText:
      "يُؤكَّد سنّ اليأس بعد 12 شهرًا دون دورة. هل تريدين الانتقال إلى مسار سنّ اليأس؟ من الآن، يجب إبلاغ طبيبكِ بأي نزيف.",
    menopauseYes: "الانتقال إلى مسار سنّ اليأس",
    noThanks: "لا، شكرًا",
    latePromptTitle: "سؤال عند تأخّر الدورة",
    latePromptText:
      "بعد 7 أيام من التأخّر، تقترح الصفحة الرئيسية تسجيل دورتكِ أو الانتقال إلى متابعة الحمل. ليس في إشعار أبدًا.",
  },
  en: {
    termLine: "Term (41 weeks): {date}.",
    landmarkLine: "Birth planned around {weeks} weeks, on {date}. Your team sets the date.",
    landmarkRange: "Birth planned between {from} and {to} weeks, from {fromDate} to {toDate}. Your team sets the date.",
    situationLabel: "SITUATION GIVEN BY MY TEAM (OPTIONAL)",
    situationText:
      "Some situations bring the planned birth date forward. Only choose what your team told you: this stays on your phone.",
    situation_standard: "Pregnancy without particular condition",
    situation_gdm_diet: "Gestational diabetes on diet",
    situation_gdm_insulin: "Gestational diabetes on insulin",
    situation_fgr: "Baby's growth restriction",
    situationNote:
      "Usual landmark: 41 weeks without a particular condition, 40 on diet, 39 on insulin, 37 to 38 for growth restriction.",
    lateTitle: "Your period is {days} days late",
    lateText:
      "It was expected around {date}. A late period often has a simple cause (stress, travel, breastfeeding, illness). If a pregnancy is possible, a test can help.",
    latePrivacy: "This question only appears in the app, never in a notification.",
    periodCame: "My period has come",
    testPositive: "My test is positive",
    notNow: "Not now",
    pregnancyConfirm:
      "Pregnancy follow-up will be dated from your last period on {date}. You can correct it with the date given by your doctor or midwife.",
    startPregnancy: "Switch to pregnancy follow-up",
    cancel: "Cancel",
    expectedLabel: "PERIOD EXPECTED ON",
    daysLate: "{days} days late",
    pausedLabel: "YOUR NEXT PERIOD",
    pausedTitle: "No prediction for now",
    pausedText:
      "After a pregnancy, the cycle takes time to return. Record the first day of your next period to restart predictions.",
    pausedLink: "Record my period",
    pmaTitle: "Do you have your blood test result?",
    pmaText: "Take all the time you need. Your answer stays on your phone.",
    pmaPositive: "Positive result",
    pmaNegative: "Negative result",
    later: "Later",
    pmaPositiveConfirm:
      "Pregnancy follow-up will open. Enter the date of the transfer or insemination there to date the pregnancy.",
    pmaNegativeTitle: "We are with you",
    pmaNegativeText:
      "A negative result is hard. Your team will go over the next steps with you. Talking to someone close or to a psychologist can help.",
    close: "Close",
    birthTitle: "Has your baby been born?",
    birthText:
      "Your follow-up shows more than 42 weeks of amenorrhoea. If your baby has been born, record it to switch to postpartum follow-up. Otherwise, check the dating with your maternity unit.",
    birthYes: "Record the birth",
    checkDating: "Correct the dating",
    menopauseTitle: "No period recorded for 12 months",
    menopauseText:
      "Menopause is confirmed after 12 months without a period. Would you like to switch to the menopause journey? From now on, any bleeding should be reported to your doctor.",
    menopauseYes: "Switch to the menopause journey",
    noThanks: "No thanks",
    latePromptTitle: "Question when a period is late",
    latePromptText:
      "After 7 days late, the home screen offers to record your period or switch to pregnancy follow-up. Never in a notification.",
  },
  aeb: {
    termLine: "وقت الولادة (41 جمعة): {date}.",
    landmarkLine: "الولادة متوقّعة حوالي {weeks} جمعة، نهار {date}. الفريق متاعك هو اللي يحدّد النهار.",
    landmarkRange: "الولادة متوقّعة بين {from} و{to} جمعة، من {fromDate} لـ{toDate}. الفريق متاعك هو اللي يحدّد النهار.",
    situationLabel: "حالة قالهالي الفريق متاعي (موش إجباري)",
    situationText:
      "فمّا حالات تقدّم نهار الولادة. اختاري كان اللي قالهولك الفريق متاعك: المعلومة هذي تقعد في التليفون متاعك.",
    situation_standard: "حمل عادي",
    situation_gdm_diet: "سكّر الحمل بالريجيم",
    situation_gdm_insulin: "سكّر الحمل بالأنسولين",
    situation_fgr: "البيبي ما يكبرش كيف العادة",
    situationNote:
      "العادة: 41 جمعة في الحمل العادي، 40 بالريجيم، 39 بالأنسولين، 37 لـ38 كان البيبي ما يكبرش كيف العادة.",
    lateTitle: "الدورة متاعك متأخّرة {days} أيّام",
    lateText:
      "كانت منتظرة حوالي {date}. التأخير ساعات يكون عندو سبب عادي (ستراس، سفر، رضاعة، مرض). كان الحمل ينجم يكون، تست ينجم يعاونك.",
    latePrivacy: "السؤال هذا يظهر كان في التطبيقة، عمرو ما يجي في نوتيفيكاسيون.",
    periodCame: "جاتني الدورة",
    testPositive: "التست متاعي إيجابي",
    notNow: "موش توّا",
    pregnancyConfirm:
      "متابعة الحمل باش تتحسب من آخر دورة متاعك نهار {date}. تنجم تصلّحها بالتاريخ اللي يعطيهولك الطبيب ولّا القابلة.",
    startPregnancy: "تعدّى لمتابعة الحمل",
    cancel: "إلغاء",
    expectedLabel: "الدورة منتظرة نهار",
    daysLate: "متأخّرة {days} أيّام",
    pausedLabel: "الدورة الجاية متاعك",
    pausedTitle: "ما فمّاش توقّع توّا",
    pausedText: "بعد الحمل، الدورة تاخو وقت باش ترجع. سجّلي أوّل نهار من الدورة الجاية باش ترجع التوقّعات.",
    pausedLink: "سجّل الدورة متاعي",
    pmaTitle: "عندك نتيجة التحليل؟",
    pmaText: "خوذي الوقت اللي تحتاجو. الجواب متاعك يقعد في التليفون متاعك.",
    pmaPositive: "نتيجة إيجابية",
    pmaNegative: "نتيجة سلبية",
    later: "من بعد",
    pmaPositiveConfirm: "متابعة الحمل باش تتحلّ. اكتبي فيها تاريخ النقل ولّا التلقيح باش يتحسب عمر الحمل.",
    pmaNegativeTitle: "إحنا معاك",
    pmaNegativeText:
      "النتيجة السلبية حاجة صعيبة. الفريق متاعك باش يشوف معاك الخطوات الجاية. الحكي مع حدّ قريب ولّا مع بسيكولوڨ ينجم يعاون.",
    close: "سكّر",
    birthTitle: "البيبي متاعك تولد؟",
    birthText:
      "المتابعة تورّي أكثر من 42 جمعة من آخر دورة. كان البيبي تولد، قولي باش تتعدّاي لمتابعة ما بعد الولادة. وإلّا، ثبّتي في الحساب مع الماترنيتي.",
    birthYes: "سجّل الولادة",
    checkDating: "صلّح الحساب",
    menopauseTitle: "ما تسجّلت حتّى دورة من 12 شهر",
    menopauseText:
      "سنّ اليأس يتأكّد بعد 12 شهر بلاش دورة. تحبّ تتعدّى لمسار سنّ اليأس؟ من توّا، أيّ نزيف لازم تقولي عليه للطبيب.",
    menopauseYes: "تعدّى لمسار سنّ اليأس",
    noThanks: "لا، يعيشك",
    latePromptTitle: "سؤال كي تتأخّر الدورة",
    latePromptText:
      "بعد 7 أيّام تأخير، الصفحة الرئيسية تقترح تسجّل الدورة ولّا تتعدّى لمتابعة الحمل. عمرو ما يجي في نوتيفيكاسيون.",
  },
});
