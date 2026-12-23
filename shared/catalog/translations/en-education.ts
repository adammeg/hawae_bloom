import type { ContentTranslation } from "./index";

/** English translations of the sheets without warning signs (AI-assisted, to be medically reviewed). */
export const EN_EDUCATION: Record<string, ContentTranslation> = {
  ovulation: {
    title: "Understanding ovulation",
    summary:
      "Ovulation releases an egg, usually about 14 days before the next period. The fertile window covers a few days around it.",
    sections: [
      {
        heading: "How it works",
        body: "In the middle of the cycle, a hormone (LH) triggers the release of an egg. It lives about 24 hours; sperm can survive up to 5 days. The fertile window therefore runs from about 5 days before ovulation to the day after.",
      },
      {
        heading: "Cycles that vary",
        body: "The date of ovulation changes from one cycle to the next, especially if cycles are irregular. Calendars give an estimate: they are not a reliable method of contraception.",
      },
    ],
  },
  "cycle-tracking": {
    title: "Tracking your cycle, if you wish",
    summary:
      "Noting the first day of your period helps you know your cycle length and prepare for a consultation. It is a personal choice, never an obligation.",
    sections: [
      {
        heading: "What it is for",
        body: "Knowing the usual length of your cycles (generally between 21 and 35 days in adults) helps you notice a change and easily answer your doctor's questions.",
      },
      {
        heading: "Your data stays with you",
        body: "In Hawae Bloom, period dates are stored only on your phone, in an encrypted database. The mission is completed without sending any date.",
      },
    ],
  },
  "cycle-variations": {
    title: "Variations in the cycle",
    summary:
      "A cycle can vary by a few days from month to month. Stress, travel, intense sport or illness can shift it.",
    sections: [
      {
        heading: "What is usual",
        body: "In the first years after the first period and as menopause approaches, cycles are often irregular. A variation of a few days is common at any age.",
      },
      {
        heading: "When to talk about it",
        body: "Cycles repeatedly shorter than 21 days or longer than 35 days, no period for 3 months, or very heavy periods deserve a consultation. If pregnancy is possible, a test is useful when a period is late.",
      },
    ],
  },
  pms: {
    title: "Premenstrual syndrome",
    summary:
      "Tiredness, irritability, tender breasts, bloating: these symptoms in the days before a period are common and go away with it.",
    sections: [
      {
        heading: "Recognising it",
        body: "Premenstrual syndrome combines physical and emotional symptoms that come back each cycle, in the days before the period, then ease. Noting them for a few cycles helps identify them.",
      },
      {
        heading: "What can help",
        body: "Regular exercise, enough sleep, a balanced diet and less caffeine often help. If symptoms are intense and disrupt daily life, treatments exist: talk to a doctor.",
      },
    ],
  },
  "first-periods": {
    title: "First periods",
    summary: "First periods usually come between ages 10 and 15. In the first years, cycles are often irregular.",
    sections: [
      {
        heading: "What to expect",
        body: "Periods generally last 3 to 7 days. Pads, tampons, period pants or menstrual cups: everyone chooses what suits them. Changing protection regularly meets most needs.",
      },
      {
        heading: "Talking about it",
        body: "A trusted adult, the school nurse or a doctor can answer your questions. See a doctor if you have not had a period by age 15, or if periods are very painful or very heavy.",
      },
    ],
  },
  stress: {
    title: "Recognising your stress level",
    summary: "Stress is a normal reaction. When it becomes constant, it can affect sleep, mood and the cycle.",
    sections: [
      {
        heading: "The signs",
        body: "Muscle tension, restless sleep, irritability, trouble concentrating, headaches or stomach aches can reflect prolonged stress.",
      },
      {
        heading: "Some ideas",
        body: "Identify what causes stress, allow yourself breaks, move, talk to someone you trust. If stress becomes overwhelming, a professional can support you.",
      },
    ],
  },
  breathing: {
    title: "A breathing exercise",
    summary: "Breathing slowly, with a longer out-breath, helps the body relax within a few minutes.",
    sections: [
      {
        heading: "The exercise",
        body: "Sit comfortably. Breathe in through your nose for 4 seconds, breathe out gently for 6 seconds. Repeat for 2 to 3 minutes. If you feel dizzy, go back to normal breathing.",
      },
    ],
  },
  relaxation: {
    title: "Relaxation techniques",
    summary: "Muscle relaxation, walking, stretching or mindfulness: several simple techniques help release tension.",
    sections: [
      {
        heading: "Relaxing the muscles",
        body: "Tense a group of muscles for 5 seconds (hands, shoulders, jaw), then slowly release and notice the difference. Work your way through the whole body like this.",
      },
      {
        heading: "Finding what suits you",
        body: "There is no single right method. A few minutes a day is enough to start.",
      },
    ],
  },
  "hpv-vaccination": {
    title: "Vaccination against human papillomavirus (HPV)",
    summary:
      "The HPV vaccine protects against the viruses responsible for most cervical cancers. It works best before first sexual contact.",
    sections: [
      {
        heading: "Why get vaccinated",
        body: "Papillomaviruses spread very easily through intimate contact. Vaccination greatly reduces the risk of precancerous lesions and cancers.",
      },
      {
        heading: "When",
        body: "WHO recommends vaccinating girls aged 9 to 14. In Tunisia, the vaccine has been part of the national schedule since April 2025: it is free for 12-year-old girls, at school (6th year of primary) or at the basic health centre. For an older girl, ask the basic health centre or your doctor. The vaccine does not replace cervical screening.",
      },
    ],
  },
  "cervical-screening": {
    title: "Cervical cancer screening",
    summary: "Regular screening detects and treats lesions before they become cancer.",
    sections: [
      {
        heading: "How it works",
        body: "A quick sample is taken from the cervix during a gynaecological exam. It looks for abnormal cells (smear test) or the HPV virus (HPV test).",
      },
      {
        heading: "How often",
        body: "In Tunisia, screening is advised from 25 to 65, by smear or HPV test depending on your age and what is available near you. WHO recommends an HPV test from age 30. Your doctor, midwife or basic health centre tells you the right schedule for your situation.",
      },
    ],
  },
  "consultation-questions": {
    title: "Preparing your questions for a gynaecology appointment",
    summary: "Writing your questions down in advance helps you make the most of the consultation.",
    sections: [
      {
        heading: "Before the appointment",
        body: "Note the date of your last period, your treatments, your questions and what worries you. You can export your records as a PDF from the settings.",
      },
      {
        heading: "During",
        body: "You can ask to have someone with you, ask all your questions, ask for explanations, and refuse or stop an examination.",
      },
    ],
  },
  hydration: {
    title: "Staying hydrated",
    summary: "Water is the best drink. Needs increase with heat, physical activity, pregnancy and breastfeeding.",
    sections: [
      {
        heading: "Guidelines",
        body: "Drink regularly through the day, without waiting until you are thirsty, preferring water. Limit sugary drinks. Some conditions (heart or kidney) require specific instructions from your doctor.",
      },
    ],
  },
  "physical-activity": {
    title: "Moving every day",
    summary:
      "WHO recommends 150 to 300 minutes of moderate activity a week for adults. Every activity counts, even short ones.",
    sections: [
      {
        heading: "Guidelines",
        body: "Brisk walking, cycling, dancing, swimming: ideally combine endurance activity with muscle strengthening twice a week. Start gently and build up gradually.",
      },
      {
        heading: "Adapting",
        body: "During pregnancy, after giving birth or when ill, ask your health professional how to adapt your activity.",
      },
    ],
  },
  "sleep-hygiene": {
    title: "Looking after your sleep",
    summary: "Regular hours, a quiet bedroom and fewer screens in the evening help restful sleep.",
    sections: [
      {
        heading: "Habits that help",
        body: "Go to bed and get up at regular times, limit caffeine after midday, avoid screens in the hour before bed, keep the bedroom cool and dark.",
      },
      {
        heading: "When to talk about it",
        body: "Trouble sleeping lasting more than three months, snoring with pauses in breathing, or marked daytime sleepiness deserve a consultation.",
      },
    ],
  },
  "balanced-nutrition": {
    title: "A balanced diet",
    summary: "Fruit, vegetables, pulses and whole grains every day; less salt, sugar and processed fats.",
    sections: [
      {
        heading: "WHO guidelines",
        body: "At least 400 g of fruit and vegetables a day, limit free sugars and salt (under 5 g a day), favour unsaturated fats (olive oil, fish). The aim is to do yourself good, without guilt.",
      },
    ],
  },
  "contraception-overview": {
    title: "Methods of contraception",
    summary: "There are many methods: the best one is the one that suits you, chosen with a health professional.",
    sections: [
      {
        heading: "The main families",
        body: "Hormonal methods (pill, patch, ring, implant, hormonal IUD, injection), copper IUD, condoms (the only ones that also protect against sexually transmitted infections), permanent methods. Their effectiveness also depends on how easy they are to use.",
      },
      {
        heading: "Emergency contraception",
        body: "After unprotected sex, emergency contraception (pill or copper IUD) can prevent pregnancy: the sooner it is used, the more effective it is. Ask a pharmacy or doctor for advice quickly.",
      },
    ],
  },
  "fertility-basics": {
    title: "Understanding fertility",
    summary: "Most couples conceive within a year. Fertility declines gradually with age, more clearly after 35.",
    sections: [
      {
        heading: "When to see a doctor",
        body: "It is recommended to see a doctor after 12 months of trying without pregnancy, or after 6 months if you are 35 or older, or sooner with very irregular cycles, known endometriosis or a particular medical history.",
      },
      {
        heading: "For both partners",
        body: "A fertility assessment concerns both partners. Tobacco, alcohol and some workplace exposures can reduce fertility.",
      },
    ],
  },
  preconception: {
    title: "Preparing for pregnancy",
    summary: "A consultation before pregnancy reviews your health, treatments and vaccinations.",
    sections: [
      {
        heading: "Folic acid",
        body: "WHO and professional societies recommend 0.4 mg of folic acid a day, from at least one month before conception until 12 weeks of pregnancy, to reduce the risk of neural tube defects. Some situations need a different dose, prescribed by your doctor.",
      },
      {
        heading: "Taking stock",
        body: "Vaccinations to check before pregnancy (rubella, chickenpox; other vaccines are given during pregnancy), current treatments (do not stop them without advice), stopping tobacco and alcohol, chronic conditions to stabilise.",
      },
    ],
  },
  "menopause-basics": {
    title: "Menopause in a few words",
    summary:
      "Menopause is when periods stop for good. It is confirmed after 12 months without a period and happens on average around 51.",
    sections: [
      {
        heading: "Three periods",
        body: "Perimenopause is the transition, with irregular cycles. Menopause is confirmed afterwards, after 12 months without a period. Postmenopause means the years that follow.",
      },
      {
        heading: "No diagnosis by age",
        body: "Age alone is not enough to say where you are. Menopause before 40 should always lead to a consultation.",
      },
    ],
  },
  "pregnancy-changes": {
    title: "Body changes during pregnancy",
    summary:
      "Nausea, tiredness, tender breasts, then a strained back and harder sleep: the body adapts throughout pregnancy.",
    sections: [
      {
        heading: "In the first trimester",
        body: "Tiredness, nausea, frequent urges to pass urine and tender breasts are common. They often ease towards the end of the first trimester.",
      },
      {
        heading: "Afterwards",
        body: "Reflux, constipation, heavy legs, ligament or lower-back pain are common. Talk about them at your appointments: simple solutions exist, and some medicines should be avoided without advice.",
      },
    ],
  },
  "fetal-development": {
    title: "Your baby's development, week by week",
    summary:
      "Weeks of pregnancy are counted from the first day of the last period. The embryo's age is about two weeks less.",
    sections: [
      {
        heading: "Gestational age and embryonic age",
        body: "Gestational age (in weeks of pregnancy) starts from the first day of the last period. Embryonic age starts from fertilisation, about two weeks later. A pregnancy lasts about 40 weeks, or about 38 weeks of development.",
      },
      {
        heading: "Your team's dating is what counts",
        body: "The first-trimester ultrasound (crown-rump length measurement) dates the pregnancy precisely. If your doctor or midwife has corrected the date, that is the one to keep.",
      },
      {
        heading: "Landmarks, not measurements to compare",
        body: "Stages of development are general landmarks. Every pregnancy is different: only your team can interpret your tests.",
      },
    ],
  },
  "prenatal-exams": {
    title: "Antenatal tests",
    summary: "Regular check-ups, blood tests and ultrasounds follow the pregnancy and allow screening to be offered.",
    sections: [
      {
        heading: "How often you are seen",
        body: "WHO recommends at least 8 contacts during pregnancy. In Tunisia, the national perinatal programme provides at least 4 antenatal consultations, at the basic health centre, with your doctor or your midwife, and three ultrasounds, one per trimester. Your team tells you the schedule suited to your pregnancy.",
      },
      {
        heading: "The tests",
        body: "Blood group and rhesus, irregular antibody screening, serology (rubella, toxoplasmosis, syphilis, HIV, hepatitis B), gestational diabetes testing depending on risk factors, screening for trisomy 21 offered. Each test is explained to you: you can accept or decline screening.",
      },
      {
        heading: "Screening for gestational diabetes",
        body: "It is offered if you have at least one risk factor: age 40 or over, body mass index (BMI) of 30 or more, gestational diabetes in a previous pregnancy, a baby weighing 4 kg or more at birth, diabetes in a parent, brother or sister, or polycystic ovary syndrome (PCOS). It has two steps. First, a fasting blood test between 10 and 14 weeks: from 0.95 g/L, your team offers you care for it. If this result is normal, a test with a 75 g sugar drink (OGTT) is offered between 24 and 28 weeks, with several blood samples. If you are expecting twins, only the early blood test is recommended. Sugar in the urine is no longer advised for this screening. Your team decides with you according to your situation.",
      },
      {
        heading: "If you are rhesus negative",
        body: "Your team explains anti-D immunoglobulin prevention, offered depending on your situation. Report any bleeding, fall or blow to the abdomen without delay: an injection may be needed within 72 hours.",
      },
      {
        heading: "Vaccines during pregnancy",
        body: "Some vaccines protect both mother and baby: flu during the season, and dTCa, a single vaccine against diphtheria, tetanus and whooping cough. In Tunisia, the Ministry of Health recommends one dose of dTCa from 28 weeks of amenorrhoea, preferably before 32 weeks, in every pregnancy, even if your last booster was less than 10 years ago. Ask your doctor, your midwife or the basic health centre what is recommended for you.",
      },
    ],
  },
  "childbirth-preparation": {
    title: "Preparing for the birth",
    summary: "Preparation sessions, a birth plan and a bag packed in advance help you approach the birth more calmly.",
    sections: [
      {
        heading: "Preparation",
        body: "Birth and parenting preparation sessions are offered by some maternity units, midwives and health facilities. They cover how labour unfolds, pain management, breastfeeding and going home. Ask your team what is available near you.",
      },
      {
        heading: "When to go to the maternity unit",
        body: "Your team gives you guidance: generally, regular and close contractions for some time, waters breaking, bleeding or the baby moving less. If in doubt, call the maternity unit.",
      },
    ],
  },
  "breastfeeding-information": {
    title: "Learning about breastfeeding, if you wish",
    summary:
      "Breastfeeding, bottle-feeding or combining both: it is your choice. Learning in advance helps you decide calmly.",
    sections: [
      {
        heading: "Guidelines",
        body: "WHO recommends exclusive breastfeeding for six months when it is possible and wanted. Infant formula is a safe alternative when prepared according to the instructions.",
      },
      {
        heading: "A choice that is respected",
        body: "Every situation is different. Your choice is yours and can change; midwives and lactation consultants can support you, whatever you choose.",
      },
    ],
  },
  "postpartum-preparation": {
    title: "Preparing for after the birth",
    summary: "Planning help at home, appointments and the postpartum warning signs makes the first weeks easier.",
    sections: [
      {
        heading: "Getting organised",
        body: "Identify people who can help, prepare meals in advance, note useful contacts (maternity unit, midwife, paediatrician) and plan the postnatal visit.",
      },
      {
        heading: "Taking care of yourself too",
        body: "The first weeks are physically and emotionally intense. Asking for help is a strength, not a failure.",
      },
    ],
  },
  "postpartum-recovery": {
    title: "Physical recovery after giving birth",
    summary: "The body recovers gradually over several weeks. Every recovery has its own pace.",
    sections: [
      {
        heading: "Lochia",
        body: "After the birth, bleeding called lochia lasts several weeks: red in the first days, it becomes pinkish then whitish and usually stops around 4 to 6 weeks. A small return of bleeding may occur around the third week.",
      },
      {
        heading: "Scars and pain",
        body: "The perineum, an episiotomy or a caesarean take time to heal. Rest whenever you can and mention any persistent pain to your midwife or doctor.",
      },
      {
        heading: "The postnatal visit",
        body: "A postnatal consultation is planned in the weeks after the birth, at the basic health centre, with your doctor or your midwife. It is the time to talk about recovery, contraception, rehabilitation and your mood.",
      },
    ],
  },
  "pelvic-floor": {
    title: "Pelvic floor rehabilitation",
    summary:
      "The pelvic floor is strained during pregnancy and birth. Exercises and, if needed, rehabilitation help it regain its tone.",
    sections: [
      {
        heading: "Why",
        body: "Urine leaks, a feeling of heaviness or uncontrolled wind are common after giving birth. They are not inevitable: suitable rehabilitation improves them in most cases.",
      },
      {
        heading: "How",
        body: "Your midwife or physiotherapist assesses the pelvic floor at the postnatal visit and offers sessions if needed. It is best to wait for their advice before resuming intense sport.",
      },
    ],
  },
  "infant-feeding": {
    title: "Feeding your baby: breast, bottle or both",
    summary:
      "Every way of feeding your baby deserves support. What matters is that the baby is fed and that you are supported.",
    sections: [
      {
        heading: "If you breastfeed",
        body: "The beginning can be difficult: a good position, frequent feeds and help from a midwife or lactation consultant often make the difference. Severe pain, cracked nipples or a red, painful breast with fever should be reported.",
      },
      {
        heading: "If you bottle-feed",
        body: "Prepare infant formula according to the instructions (water, measuring, hygiene). It is an equally legitimate choice.",
      },
      {
        heading: "When to ask for advice",
        body: "If the baby has few wet nappies, seems very sleepy, is not gaining weight, or if you are worried, contact the maternity unit, the basic health centre or the paediatrician.",
      },
    ],
  },
  "perimenopause-hormones": {
    title: "Understanding the hormonal changes of perimenopause",
    summary:
      "During perimenopause, hormones fluctuate before declining. Periods become irregular and other symptoms may appear.",
    sections: [
      {
        heading: "A transition",
        body: "Perimenopause often starts in the forties and lasts several years. Cycles get shorter or longer, periods may be heavier. Hot flushes, sleep problems and mood changes are common.",
      },
      {
        heading: "Contraception",
        body: "Pregnancy is still possible during perimenopause. Contraception is recommended until menopause is confirmed: talk to your doctor about it.",
      },
    ],
  },
  "hot-flashes": {
    title: "Hot flushes",
    summary:
      "Common during the transition, they can last several years. Noting them helps you talk about them with your doctor.",
    sections: [
      {
        heading: "What can help",
        body: "Layered clothing, a cool bedroom, spotting your triggers (hot drinks, alcohol, spices, stress), regular physical activity, stopping smoking.",
      },
      {
        heading: "Treatments exist",
        body: "If hot flushes disrupt your daily life, hormonal and non-hormonal treatments exist. The choice depends on your health and history: only a consultation can decide.",
      },
    ],
  },
  "menopause-sleep": {
    title: "Sleeping better during the transition",
    summary: "Waking at night is common during the transition, often linked to night sweats or anxiety.",
    sections: [
      {
        heading: "Habits that help",
        body: "A cool bedroom, regular hours, physical activity during the day, less caffeine and alcohol, relaxation techniques. Cognitive behavioural therapy is effective for insomnia.",
      },
    ],
  },
  "menopause-treatments": {
    title: "Options for managing menopause",
    summary:
      "Hormone therapy, non-hormonal treatments, local treatments, lifestyle: several options exist. None should be started without a medical assessment.",
    sections: [
      {
        heading: "Menopausal hormone therapy",
        body: "It is the most effective treatment for hot flushes. Its benefits and risks depend on age, time since menopause, and personal and family history. It is decided with a doctor, after an assessment.",
      },
      {
        heading: "Other options",
        body: "Non-hormonal treatments, local treatments for vaginal dryness, cognitive behavioural therapy and lifestyle can help. Hawae Bloom does not recommend any treatment: prepare your questions for the consultation.",
      },
    ],
  },
  "bone-health": {
    title: "Looking after your bones",
    summary:
      "After menopause, bone loss speeds up. Physical activity, calcium, vitamin D and fall prevention protect the bones.",
    sections: [
      {
        heading: "Every day",
        body: "Weight-bearing activities (walking, dancing) and muscle strengthening, enough calcium (dairy products, calcium-rich waters, green vegetables) and vitamin D, no tobacco, limited alcohol.",
      },
      {
        heading: "Screening",
        body: "Depending on your risk factors (previous fracture, corticosteroids, low weight, family history), your doctor may offer a bone density scan.",
      },
    ],
  },
  "sexual-wellness-menopause": {
    title: "Intimate life and menopause",
    summary:
      "Desire and comfort can change. These changes are common, and solutions exist if you want to talk about them.",
    sections: [
      {
        heading: "Common changes",
        body: "Tiredness, dryness, pain, self-image or life circumstances can influence intimate life. There is no norm to reach.",
      },
      {
        heading: "Talking about it",
        body: "Your gynaecologist, a midwife or a sex therapist can help you. The Intimacy section of the app offers more information.",
      },
    ],
  },
  "menopause-consultation": {
    title: "Preparing a menopause consultation",
    summary: "A summary of your symptoms and questions helps your gynaecologist offer you suitable care.",
    sections: [
      {
        heading: "Your summary",
        body: "The menopause journal can generate a summary of your notes (hot flushes, sleep, mood, genitourinary symptoms, periods) to share if you wish.",
      },
      {
        heading: "Your questions",
        body: "Note what bothers you most, your personal and family history (breast cancer, blood clots, cardiovascular disease) and the treatments you take.",
      },
    ],
  },
};
