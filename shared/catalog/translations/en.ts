import type { ContentTranslation } from "./index";

/** English translations (AI-assisted, to be medically reviewed). Priority: sheets with warning signs. */
export const EN: Record<string, ContentTranslation> = {
  "breast-changes": {
    title: "Knowing your breasts and their normal changes",
    summary:
      "Breasts change with the cycle, pregnancy and age. Knowing them helps you notice an unusual change, without replacing screening.",
    sections: [
      {
        heading: "Normal changes",
        body: "Before a period, breasts may be more tender, swollen or slightly lumpy to the touch. These changes usually go away after the period. They also change during pregnancy, breastfeeding and menopause.",
      },
      {
        heading: "Being attentive, without worrying",
        body: "Looking at your breasts from time to time helps you notice a change. This does not replace breast cancer screening: in Tunisia, a mammogram is most often offered every two years from age 50, and earlier with a family history. Your doctor tells you the right schedule for your age and history.",
      },
    ],
    warningSigns: [
      "A new lump that persists after your period",
      "A change in the skin (puckering, orange-peel look, persistent redness)",
      "Discharge from the nipple, especially if bloody",
      "A nipple that has recently turned inwards",
      "A lump under the armpit",
    ],
  },
  "vaginal-discharge": {
    title: "Normal vaginal discharge",
    summary:
      "White or clear discharge is normal: it protects and cleans the vagina, and its appearance changes during the cycle.",
    sections: [
      {
        heading: "What is normal",
        body: "Discharge is more abundant, clear and stretchy around ovulation, and thicker in the second half of the cycle. It often increases during pregnancy. A light smell is normal.",
      },
      {
        heading: "Taking care of yourself",
        body: "Washing the outside with water or a mild soap is enough. Vaginal douches and scented products upset the natural flora and are not recommended.",
      },
    ],
    warningSigns: [
      "Strong or unpleasant smell",
      "Green, grey or very thick discharge like cottage cheese",
      "Itching, burning, pain during sex",
      "Fever or lower-abdominal pain at the same time",
      "Bleeding outside your period",
    ],
  },
  "when-to-consult": {
    title: "Knowing when to see a doctor",
    summary:
      "Some signs need prompt medical advice, others a planned appointment. Telling them apart helps you act at the right time.",
    sections: [
      {
        heading: "Seek care quickly",
        body: "Sudden severe abdominal pain, heavy bleeding, high fever with pelvic pain, feeling faint: call emergency services or see a doctor without waiting.",
      },
      {
        heading: "Make an appointment",
        body: "Periods that change clearly, bleeding between periods or after sex, pain during sex, or an unexplained absence of periods deserve a planned consultation.",
      },
    ],
    warningSigns: [
      "Sudden severe abdominal pain",
      "Very heavy bleeding or feeling faint",
      "Fever with lower-abdominal pain",
      "Chest pain or sudden breathlessness",
    ],
  },
  "menstrual-pain": {
    title: "Understanding period pain",
    summary:
      "Cramps at the start of a period are common. Pain that stops your usual activities is not “normal” and deserves to be assessed.",
    sections: [
      {
        heading: "Why it hurts",
        body: "The uterus contracts to shed its lining, driven by substances called prostaglandins. Heat, gentle exercise and some painkillers can help; ask for advice before taking a medicine.",
      },
      {
        heading: "When to see a doctor",
        body: "Pain that does not respond to your usual painkillers, gets worse over the years, makes you miss school or work, or also occurs during sex may point to endometriosis or another cause: talk to a doctor.",
      },
    ],
    warningSigns: [
      "Sudden, severe pain different from your usual periods",
      "Pain with fever",
      "Possible pregnancy with pain and bleeding",
    ],
  },
  "emotional-wellbeing": {
    title: "Checking in with yourself",
    summary: "Noting your mood can help you know yourself better. It is neither a diagnosis nor an obligation.",
    sections: [
      {
        heading: "A simple habit",
        body: "Taking a minute to ask how you are, what weighs on you and what does you good helps you notice your needs. In Hawae Bloom, your mood stays on your phone: it is never sent to the server or shown in the garden.",
      },
      {
        heading: "When to ask for help",
        body: "Sadness or loss of interest lasting more than two weeks, major sleep problems or overwhelming anxiety are worth talking about with a professional.",
      },
    ],
    warningSigns: ["Thoughts of death or of harming yourself: call emergency services or a helpline immediately"],
  },
  "warning-signs-general": {
    title: "Signs that should make you see a doctor",
    summary: "Knowing a few gynaecological warning signs helps you not wait when you shouldn't.",
    sections: [
      {
        heading: "Unusual bleeding",
        body: "Bleeding between periods, after sex or after menopause must always be reported to a doctor.",
      },
      {
        heading: "Pain and other signs",
        body: "Pelvic pain that settles in, persistent abnormal discharge, a lump in a breast, unexplained weight loss: see a doctor.",
      },
    ],
    warningSigns: [
      "Bleeding after menopause",
      "Heavy bleeding with feeling faint",
      "Sudden severe lower-abdominal pain",
    ],
  },
  "pregnancy-warning-signs": {
    title: "Warning signs during pregnancy",
    summary:
      "Some signs mean you must contact the maternity unit or emergency services without waiting, at any time in pregnancy.",
    sections: [
      {
        heading: "What to do",
        body: "If you notice a warning sign, do not wait for your next appointment: call your maternity unit or emergency services. It is better to go for nothing than to wait.",
      },
    ],
    warningSigns: [
      "Vaginal bleeding",
      "Leaking fluid",
      "The baby moving less or differently",
      "Severe headache, vision problems, pain under the ribs or sudden swelling of the face and hands",
      "Regular or painful contractions before 37 weeks",
      "Fever",
      "Severe abdominal pain",
      "Vomiting that stops you keeping down fluids or food",
      "Breathlessness, chest pain, a swollen and painful calf",
      "Dark thoughts or severe distress",
    ],
  },
  "postpartum-emotions": {
    title: "Looking after your mood after the birth",
    summary: "Joy, tiredness, tears, worry: emotions in the first weeks are often mixed. None of them is a failure.",
    sections: [
      {
        heading: "Being gentle with yourself",
        body: "Lack of sleep and hormonal changes make emotions more intense. There is no right way to live this period. Talking to someone you trust helps.",
      },
      {
        heading: "Your notes stay private",
        body: "If you note your mood in Hawae Bloom, it stays on your phone: it is never sent or shown in the garden.",
      },
    ],
    warningSigns: ["Thoughts of harming yourself or your baby: call emergency services immediately"],
  },
  "baby-blues-ppd": {
    title: "Baby blues and postnatal depression",
    summary:
      "The baby blues are common and pass. When sadness lasts or gets worse, it may be postnatal depression, which can be treated.",
    sections: [
      {
        heading: "The baby blues",
        body: "Most mothers have them in the days after the birth: tears, irritability, tiredness, feeling overwhelmed. They usually go away in under two weeks.",
      },
      {
        heading: "Postnatal depression",
        body: "It affects about one mother in ten. Lasting sadness, loss of pleasure, exhaustion, guilt, strong anxiety or difficulty looking after yourself beyond two weeks should make you see someone. It is nobody's fault, and effective treatments exist.",
      },
      {
        heading: "Where to find help",
        body: "Your midwife, your doctor, the basic health centre or a psychologist can support you. Those around you can also help you ask for help.",
      },
    ],
    warningSigns: [
      "Suicidal thoughts or thoughts of harming the baby",
      "Confusion, unusual talk, losing touch with reality (psychiatric emergency)",
      "Being unable to sleep even when the baby sleeps, several nights in a row",
    ],
  },
  "postpartum-warning-signs": {
    title: "Warning signs after giving birth",
    summary: "Some complications can occur several weeks after the birth. Knowing the signs helps you act fast.",
    sections: [
      {
        heading: "What to do",
        body: "If you notice one of these signs, call emergency services or the maternity unit without waiting, and say that you gave birth recently.",
      },
    ],
    warningSigns: [
      "Very heavy bleeding (soaking a pad in an hour or less) or large clots",
      "Fever or chills",
      "Chest pain, breathlessness",
      "Severe headache, vision problems",
      "A red, swollen, painful calf",
      "A scar that is red, hot or oozing",
      "Seizures",
      "Thoughts of harming yourself or your baby",
    ],
  },
  "menstrual-transition": {
    title: "Following irregular periods",
    summary:
      "Noting your periods during the transition helps your doctor take stock. Some bleeding must always be reported.",
    sections: [
      {
        heading: "What is useful to note",
        body: "Period dates, how heavy they are, bleeding between periods. These notes stay on your phone; you can include them in the summary to share with your gynaecologist.",
      },
    ],
    warningSigns: [
      "Very heavy periods with tiredness or breathlessness",
      "Bleeding between periods or after sex",
      "Any bleeding after 12 months without a period",
    ],
  },
  "cardiovascular-prevention": {
    title: "Protecting your heart after menopause",
    summary: "Cardiovascular risk rises after menopause. Heart disease is a major cause of death in women.",
    sections: [
      {
        heading: "What helps",
        body: "Have your blood pressure, cholesterol and blood sugar checked, move regularly, do not smoke, and favour a Mediterranean-style diet.",
      },
      {
        heading: "Sometimes different symptoms",
        body: "In women, a heart attack can show as breathlessness, intense tiredness, nausea or pain in the back or jaw, not only as chest pain.",
      },
    ],
    warningSigns: [
      "Pain or tightness in the chest, sudden breathlessness, feeling faint: call emergency services immediately",
    ],
  },
  "genitourinary-symptoms": {
    title: "Genitourinary symptoms of menopause",
    summary:
      "Vaginal dryness, pain during sex, urgent need to pass urine or repeated urinary infections are common and treatable.",
    sections: [
      {
        heading: "What happens",
        body: "Lower oestrogen thins the tissues of the vagina and bladder. Unlike hot flushes, these symptoms tend to persist without treatment.",
      },
      {
        heading: "What helps",
        body: "Vaginal moisturisers and lubricants and, after medical advice, local treatments. Feel free to talk about it: these are medical symptoms, not a taboo subject.",
      },
    ],
    warningSigns: ["Bleeding after menopause", "Burning when passing urine with fever or back pain"],
  },
};
