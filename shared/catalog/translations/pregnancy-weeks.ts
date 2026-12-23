import { PREGNANCY_WEEKS, type PregnancyWeekGuide } from "../pregnancy-weeks";
import type { ContentTranslation, TranslatedLanguage } from "./index";

/**
 * Weekly pregnancy guide in the other languages (AI-assisted, to be
 * reviewed). One entry per range of PREGNANCY_WEEKS, in the same order:
 * [development, for you, follow-up].
 */
type Band = [development: string, forYou: string, followUp: string];

const WEEKS: Record<TranslatedLanguage, Band[]> = {
  en: [
    [
      "The embryo implants and its main organs begin to form. The heart starts beating around 6 weeks of pregnancy (about 4 weeks of development).",
      "Tiredness, nausea and tender breasts are common. Remember folic acid if your doctor advised it.",
      "Book your first pregnancy consultation. Any bleeding or pain on one side must be reported quickly.",
    ],
    [
      "The embryo becomes a fetus around 10 weeks (about 8 weeks of development). The limbs take shape.",
      "Nausea is often at its peak. Stay hydrated and eat small, frequent meals.",
      "First consultation and blood tests. Book the first-trimester ultrasound: it is done between 11 weeks and 13 weeks + 6 days. If you have a risk factor for gestational diabetes, a fasting glucose test is offered between 10 and 14 weeks.",
    ],
    [
      "The fetus is a few centimetres long and already moves, though you cannot feel it yet.",
      "Nausea often eases. Energy comes back for many women.",
      "First-trimester ultrasound, between 11 weeks and 13 weeks + 6 days, if not done yet: it refines the dating of the pregnancy. Screening may be offered and explained to you. The fasting glucose test, offered if you have a risk factor for gestational diabetes, is done before 14 weeks.",
    ],
    [
      "The skeleton strengthens and the fetus gradually hears sounds.",
      "Some women start to feel the first movements, often between 16 and 22 weeks.",
      "Monthly consultation. Ask about birth-preparation classes near you.",
    ],
    [
      "Movements become clearer. The organs continue to mature.",
      "Your belly grows rounder and your back may be strained.",
      "Second-trimester (anomaly) ultrasound, usually between 20 and 25 weeks. From 20 weeks, severe headache, vision problems or sudden swelling mean you should call the maternity unit.",
    ],
    [
      "The fetus grows and gains weight; its lungs develop.",
      "Reflux, heavy legs or cramps are common. If you have a risk factor for gestational diabetes and your early fasting glucose was normal, the test with 75 g of sugar (OGTT) is offered between 24 and 28 weeks.",
      "Monthly consultation. Learn your baby's usual movements: any change means calling the maternity unit.",
    ],
    [
      "Start of the third trimester: the fetus opens its eyes and keeps growing.",
      "Sleep may become harder. Rest whenever you can.",
      "Monthly consultation, possibly birth-preparation sessions.",
    ],
    [
      "The fetus gains weight and often turns head down.",
      "Breathlessness and frequent urges to pass urine are common.",
      "Third-trimester ultrasound (usually between 30 and 35 weeks). Pack your maternity bag and note the signs for when to go in.",
    ],
    [
      "The baby is considered full term from 37 weeks.",
      "Irregular contractions may occur. Follow the guidance given by your maternity unit.",
      "More frequent check-ups. Waters breaking, bleeding, regular contractions or the baby moving less: call the maternity unit.",
    ],
    [
      "The term is set at 41 weeks (287 days after the first day of the last period). With gestational diabetes or growth restriction, your team may plan the birth earlier. Only a minority of babies are born on the due date.",
      "The wait can feel long: it is not your doing.",
      "Your maternity unit organises closer monitoring as the term approaches and decides what to do if it is passed.",
    ],
  ],
  ar: [
    [
      "يُعشّش الجنين ثم تبدأ أعضاؤه الرئيسية في التكوّن. يبدأ القلب في النبض حوالي الأسبوع 6 من الحمل (حوالي 4 أسابيع من النموّ).",
      "التعب والغثيان وحساسية الثديين شائعة. تذكّري حمض الفوليك إذا نصحكِ طبيبكِ به.",
      "خذي موعدًا للاستشارة الأولى للحمل. يجب الإبلاغ بسرعة عن أي نزيف أو ألم في جهة واحدة.",
    ],
    [
      "يصبح الجنين «جنينًا متكاملًا» حوالي الأسبوع 10 (حوالي 8 أسابيع من النموّ). تتشكّل الأطراف.",
      "الغثيان غالبًا في أقصاه. اشربي جيدًا وقسّمي الوجبات.",
      "الاستشارة الأولى والتحاليل الدموية. احجزي تصوير الثلث الأول: يُجرى بين الأسبوع 11 والأسبوع 13 + 6 أيام. إذا كان لديكِ عامل خطر لسكري الحمل، يُقترح تحليل السكر على الريق بين الأسبوع 10 و14.",
    ],
    [
      "يبلغ طول الجنين بضعة سنتيمترات ويتحرّك بالفعل، دون أن تشعري به بعد.",
      "غالبًا ما يخفّ الغثيان. تعود الطاقة لكثير من النساء.",
      "تصوير الثلث الأول، بين الأسبوع 11 والأسبوع 13 + 6 أيام، إذا لم يُجرَ بعد: يدقّق تأريخ الحمل. قد يُقترح عليكِ كشف ويُشرح لكِ. يُجرى تحليل السكر على الريق، المقترح عند وجود عامل خطر لسكري الحمل، قبل الأسبوع 14.",
    ],
    [
      "يتقوّى الهيكل العظمي ويبدأ الجنين تدريجيًا في سماع الأصوات.",
      "تبدأ بعض النساء في الإحساس بالحركات الأولى، غالبًا بين الأسبوع 16 و22.",
      "استشارة شهرية. اسألي عن حصص التحضير للولادة القريبة منكِ.",
    ],
    [
      "تصبح الحركات أوضح. تواصل الأعضاء نضجها.",
      "يستدير البطن، وقد يتعب الظهر.",
      "تصوير الثلث الثاني المورفولوجي (عادة بين الأسبوع 20 و25). ابتداءً من الأسبوع 20، الصداع الشديد أو اضطرابات الرؤية أو الانتفاخ المفاجئ تستوجب الاتصال بقسم الولادة.",
    ],
    [
      "ينمو الجنين ويزداد وزنه، وتتطوّر رئتاه.",
      "الارتجاع وثقل الساقين والتشنّجات شائعة. إذا كان لديكِ عامل خطر لسكري الحمل وكان السكر على الريق طبيعيًا في بداية الحمل، يُقترح اختبار شرب 75 غ من السكر بين الأسبوع 24 و28.",
      "استشارة شهرية. تعرّفي على حركات طفلكِ المعتادة: أي تغيّر يستوجب الاتصال بقسم الولادة.",
    ],
    [
      "بداية الثلث الثالث: يفتح الجنين عينيه ويواصل النموّ.",
      "قد يصبح النوم أصعب. استريحي كلما أمكن.",
      "استشارة شهرية، وربما حصص تحضير للولادة.",
    ],
    [
      "يزداد وزن الجنين وغالبًا ما يتّخذ وضعية الرأس إلى الأسفل.",
      "ضيق التنفّس والرغبة المتكرّرة في التبوّل شائعان.",
      "تصوير الثلث الثالث (عادة بين الأسبوع 30 و35). حضّري حقيبة الولادة وسجّلي علامات الذهاب.",
    ],
    [
      "يُعتبر الطفل مكتمل النموّ ابتداءً من الأسبوع 37.",
      "قد تحدث تقلّصات غير منتظمة. اتبعي التعليمات التي يقدّمها قسم الولادة.",
      "استشارات متقاربة. نزول الماء، نزيف، تقلّصات منتظمة أو طفل يتحرّك أقل: اتصلي بقسم الولادة.",
    ],
    [
      "يُحدَّد موعد الولادة في 41 أسبوعًا (287 يومًا بعد أول يوم من آخر دورة). في حالة سكري الحمل أو تأخّر النموّ، قد يبرمج فريقكِ الولادة قبل ذلك. أقلية فقط من الأطفال يولدون في الموعد المتوقّع.",
      "قد يكون الانتظار طويلًا: لستِ مسؤولة عن ذلك.",
      "ينظّم قسم الولادة مراقبة أقرب عند اقتراب الموعد ويقرّر ما يجب فعله إذا تجاوزه الحمل.",
    ],
  ],
  aeb: [
    [
      "الجنين يتعشّش ومن بعد أعضاؤو الأساسية يبداو يتكوّنو. القلب يبدا يضرب قريب 6 جمعات حمل (قريب 4 جمعات من الكبران).",
      "التعب، الغثيان والبزّولة اللي توجع عاديين برشا. ما تنساش حمض الفوليك كان الطبيب نصحك بيه.",
      "خوذي موعد لأوّل استشارة حمل. أي دم ولّا وجيعة من جهة وحدة لازم تقوليه بالزربة.",
    ],
    [
      "الجنين يولّي «فيتوس» قريب 10 جمعات (قريب 8 جمعات من الكبران). اليدين والساقين يبداو يبانو.",
      "الغثيان عادةً في أقواه. اشرب الماء وكول شويّة شويّة.",
      "أوّل استشارة وتحليل دم. خذي موعد إيكوغرافي الثلث الأوّل: تتعمل بين 11 جمعة و13 جمعة + 6 أيّام. كان عندك عامل خطر متاع سكّري الحمل، يقترحو عليك تحليل السكّر على الريق بين 10 و14 جمعة.",
    ],
    [
      "الجنين طولو كم من سنتيمتر ويتحرّك، أما مازلت ما تحسّيش بيه.",
      "الغثيان عادةً يخفّ. الطاقة ترجع لبرشا نساء.",
      "إيكوغرافي الثلث الأوّل، بين 11 جمعة و13 جمعة + 6 أيّام، كان مازلت ما عملتهاش: تدقّق حساب الحمل. ينجّمو يقترحولك كشف ويفسّروهولك. تحليل السكّر على الريق، اللي يقترحوه كان عندك عامل خطر متاع سكّري الحمل، يتعمل قبل 14 جمعة.",
    ],
    [
      "العظام تتقوّى والجنين بالشويّة يولّي يسمع الأصوات.",
      "فمّا نساء يبداو يحسّو بأوّل الحركات، عادةً بين 16 و22 جمعة.",
      "استشارة كل شهر. اسألي على حصص التحضير للولادة القريبة منّك.",
    ],
    [
      "الحركات تولّي أوضح. الأعضاء تكمّل تكبر.",
      "الكرش تتدوّر، والظهر ينجّم يتعب.",
      "إيكوغرافي الثلث الثاني المورفولوجية (عادةً بين 20 و25 جمعة). من 20 جمعة، وجيعة راس قويّة، مشاكل في الشوف ولّا نفخة فجأة: عيّطي للماترنيتي.",
    ],
    [
      "الجنين يكبر ويزيد في الميزان، والرية متاعو تتطوّر.",
      "الحموضة، الساقين الثقال ولّا التشنّجات عاديين. كان عندك عامل خطر متاع سكّري الحمل والسكّر على الريق كان عادي في أوّل الحمل، يقترحو عليك اختبار الـ75 غ سكّر بين 24 و28 جمعة.",
      "استشارة كل شهر. اعرفي حركات البيبي العادية: أي تبديل لازمك تعيّطي للماترنيتي.",
    ],
    [
      "بداية الثلث الثالث: الجنين يحلّ عينيه ويكمّل يكبر.",
      "النوم ينجّم يولّي أصعب. ارتاحي وقتلي تنجّمي.",
      "استشارة كل شهر، وكان فمّا حصص تحضير للولادة.",
    ],
    [
      "الجنين يزيد في الميزان وعادةً يدوّر راسو للوطة.",
      "النفس المقطوع وإنّك تحب تبول برشا عاديين.",
      "إيكوغرافي الثلث الثالث (عادةً بين 30 و35 جمعة). حضّري الساك متاع الماترنيتي واكتبي العلامات باش تمشي.",
    ],
    [
      "البيبي يتحسب كامل من 37 جمعة.",
      "تنجّم تجي تقلّصات موش منتظمة. اتبّعي النصايح متاع الماترنيتي.",
      "استشارات أقرب. الماء نزل، دم، تقلّصات منتظمة ولّا البيبي يتحرّك أقل: عيّطي للماترنيتي.",
    ],
    [
      "وقت الولادة محسوب في 41 جمعة (287 نهار بعد أوّل نهار من آخر عادة). كان فمّا سكّر الحمل ولّا البيبي ما يكبرش كيف العادة، الفريق متاعك ينجم يبرمج الولادة قبل. كان شويّة بيبيات يتولدو نهار الموعد بالضبط.",
      "الاستنّاء ينجّم يطوّل: موش إنتي السبب.",
      "الماترنيتي تنظّم مراقبة أقرب كي يقرب الوقت وتقرّر شنوّة يتعمل كان فات.",
    ],
  ],
};

const UNIT: Record<TranslatedLanguage, { weeks: string; development: string; forYou: string; followUp: string }> = {
  en: { weeks: "weeks", development: "Development", forYou: "For you", followUp: "Your care" },
  ar: { weeks: "أسبوع", development: "النموّ", forYou: "بالنسبة لكِ", followUp: "متابعتكِ" },
  aeb: { weeks: "جمعة", development: "الكبران", forYou: "ليك إنتي", followUp: "المتابعة متاعك" },
};

/** The weekly guide in a language (falls back to French when a range is missing). */
export function pregnancyWeeksIn(language: TranslatedLanguage): PregnancyWeekGuide[] {
  return PREGNANCY_WEEKS.map((week, index) => {
    const band = WEEKS[language][index];
    return band ? { ...week, development: band[0], forYou: band[1], followUp: band[2] } : week;
  });
}

/** The guide as a reviewable content translation (same structure as the French one). */
export function pregnancyGuideTranslation(language: TranslatedLanguage): ContentTranslation {
  const unit = UNIT[language];
  const titles: Record<TranslatedLanguage, [string, string]> = {
    en: [
      "Pregnancy guide, week by week",
      "General landmarks by range of weeks of pregnancy: development, what you may feel, your care. Embryonic age is about 2 weeks less.",
    ],
    ar: [
      "دليل الحمل أسبوعًا بأسبوع",
      "معالم عامة حسب أسابيع الحمل: النموّ، ما قد تشعرين به، متابعتكِ. العمر الجنيني أقل بحوالي أسبوعين.",
    ],
    aeb: [
      "دليل الحمل جمعة بجمعة",
      "معالم عامة حسب جمعات الحمل: الكبران، شنوّة تنجّمي تحسّي، المتابعة متاعك. عمر الجنين أقل بقريب جمعتين.",
    ],
  };
  return {
    title: titles[language][0],
    summary: titles[language][1],
    sections: pregnancyWeeksIn(language).map((week) => ({
      heading: `${week.fromWeek}–${week.toWeek} ${unit.weeks}`,
      body: `${unit.development}: ${week.development}\n\n${unit.forYou}: ${week.forYou}\n\n${unit.followUp}: ${week.followUp}`,
    })),
  };
}
