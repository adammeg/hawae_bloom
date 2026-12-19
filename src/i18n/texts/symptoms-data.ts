import type { Language } from "../core";

/**
 * Symptom catalogue in the other languages (clinical triage texts: to be
 * reviewed by the medical team like the French source). Keyed by symptom id;
 * French stays in `src/data/symptoms.ts`. A test checks every id is covered.
 */
type Entry = [label: string, guidance: string];
type OtherLanguage = Exclude<Language, "fr">;

export const SYMPTOM_TEXTS: Record<OtherLanguage, Record<string, Entry>> = {
  ar: {
    fatigue: ["تعب غير معتاد", "سجّلي متى بدأ، وتأثيره على أنشطتكِ والأعراض المرافقة."],
    fever: ["حمّى ≥ 38 °م", "الحمّى تستدعي استشارة، خاصة أثناء الحمل أو بعد إجراء للإنجاب المساعد."],
    dizziness: ["دوار أو توعّك", "استلقي في مكان آمن. التوعّك الشديد أو فقدان الوعي أو نزيف مرافق حالة طارئة."],
    breathlessness: [
      "ضيق تنفّس غير معتاد",
      "إذا استمرّ أثناء الراحة أو ظهر فجأة أو رافقه ألم في الصدر، اطلبي مساعدة عاجلة.",
    ],
    "chest-pain": ["ألم في الصدر", "ألم الصدر يستدعي تقييمًا طبيًا فوريًا."],
    calf: ["ربلة ساق منتفخة أو متصلّبة أو مؤلمة", "قد تدلّ هذه العلامة على التهاب وريدي وتستدعي تقييمًا عاجلًا."],
    headache: ["صداع", "حدّدي إن كان الألم جديدًا أو مستمرًا أو مصحوبًا باضطرابات في الرؤية."],
    emotional: [
      "قلق أو حزن أو ضيق",
      "صحتكِ النفسية جزء من المتابعة. في حال أفكار انتحارية أو خطر فوري، اتصلي بالطوارئ فورًا.",
    ],
    "cycle-cramps": ["تقلّصات الحيض", "سجّلي علاقتها بالحيض ومدّتها وفعالية الوسائل المعتادة."],
    "cycle-pelvic": [
      "ألم في الحوض",
      "الألم المفاجئ أو الشديد أو في جهة واحدة، أو مع توعّك أو احتمال حمل، يجب تقييمه بسرعة.",
    ],
    "cycle-heavy-bleeding": ["حيض غزير جدًا", "حدّدي عدد الفوط، والتجلّطات، وأي دوار أو شحوب أو ضيق تنفّس."],
    "cycle-between-bleeding": [
      "نزيف بين الدورتين",
      "النزيف غير المعتاد يستحق فحصًا، خاصة إذا تكرّر أو حدث بعد علاقة جنسية.",
    ],
    "cycle-irregular": ["غياب الحيض أو عدم انتظامه", "سجّلي التواريخ وأجري اختبار حمل إن كان ذلك واردًا."],
    "cycle-discharge": ["إفرازات مهبلية غير معتادة", "حدّدي اللون والرائحة والكمية وأي حكّة أو ألم أو حمّى مرافقة."],
    "cycle-itching": ["حكّة أو حرقة", "تجنّبي التداوي الذاتي إذا كان العرض جديدًا أو مستمرًا أو متكرّرًا."],
    "cycle-dyspareunia": ["ألم أثناء العلاقة الجنسية", "سجّلي إن كان الألم سطحيًا أو عميقًا ومنذ متى."],
    "cycle-urinary": ["حرقة عند التبوّل", "استشيري بسرعة في حال حمّى أو ألم في الظهر أو دم في البول أو تفاقم."],
    "pma-injection": [
      "تفاعل في مكان الحقن",
      "سجّلي الاحمرار والانتفاخ وتطوّرهما. اتصلي بالمركز إذا امتدّ التفاعل أو أقلقكِ.",
    ],
    "pma-pelvic": [
      "ألم أو انزعاج في الحوض",
      "سجّلي الجهة والتطوّر والعلاقة بالبروتوكول. الألم المفاجئ أو المتزايد يجب تقييمه بسرعة.",
    ],
    "pma-emotional": [
      "العبء العاطفي للمسار",
      "تحدّثي مع الفريق: الدعم النفسي يمكن أن يكون جزءًا من مسار الإنجاب المساعد.",
    ],
    "pma-bloating": ["انتفاخ أو ثقل في الحوض", "راقبي التطوّر واتبعي تعليمات مركز الإنجاب المساعد."],
    "pma-swelling": [
      "انتفاخ سريع في البطن",
      "قد تكون هذه العلامة جزءًا من فرط تنبيه المبيض. اتصلي بمركزكِ دون تأخير إذا تزايدت.",
    ],
    "pma-weight": [
      "زيادة سريعة في الوزن",
      "سجّلي الوزن والمدة. الزيادة السريعة مع انتفاخ البطن أو صعوبة في التنفّس تستدعي استشارة سريعة.",
    ],
    "pma-urine": [
      "نقص واضح في البول أو بول داكن",
      "اتصلي فورًا بمركز الإنجاب المساعد أو بالطوارئ: قد تكون علامة على فرط تنبيه شديد.",
    ],
    "pma-abdominal-pain": [
      "ألم في البطن بعد العلاج أو السحب",
      "الألم القوي أو المتزايد أو غير المسكَّن أو المصحوب بقيء أو حمّى أو توعّك يستدعي استشارة عاجلة.",
    ],
    "pma-vomiting": [
      "غثيان أو قيء شديد",
      "إذا لم تعودي تحتفظين بالسوائل أو رافق القيء انتفاخ في البطن، اتصلي بالمركز بسرعة.",
    ],
    "pma-bleeding": [
      "نزيف مهبلي",
      "اتبعي التعليمات المقدّمة بعد الإجراء. النزيف الغزير أو الألم القوي أو التوعّك حالة طارئة.",
    ],
    "preg-t1-nausea": ["غثيان", "سجّلي الأطعمة والمشروبات التي تتحمّلينها وتأثيره على يومكِ."],
    "preg-t1-vomiting": [
      "قيء متكرّر",
      "استشيري بسرعة إذا لم تعودي تحتفظين بالسوائل، أو قلّ تبوّلكِ، أو فقدتِ وزنًا، أو شعرتِ بضعف شديد.",
    ],
    "preg-t1-breast": ["توتّر في الثديين", "شائع في الثلث الأول؛ سجّلي أي كتلة أو احمرار أو حمّى مرافقة."],
    "preg-t1-cramps": [
      "شدّ أسفل البطن",
      "الألم القوي أو المستمر أو في جهة واحدة أو المصحوب بنزيف يجب تقييمه دون تأخير.",
    ],
    "preg-t1-bleeding": [
      "نزيف مهبلي",
      "كل نزيف في الثلث الأول يستدعي استشارة في وقت قصير؛ وهو طارئ إذا كان غزيرًا أو مصحوبًا بألم أو حمّى أو توعّك.",
    ],
    "preg-t1-one-sided": ["ألم في جهة واحدة", "يجب استبعاد الحمل خارج الرحم، خاصة مع نزيف أو ألم في الكتف أو توعّك."],
    "preg-t1-shoulder": ["ألم في طرف الكتف", "هذه العلامة مع احتمال حمل تستدعي استشارة طبية عاجلة."],
    "preg-urinary": [
      "حرقة عند التبوّل أو رغبة متكرّرة مؤلمة",
      "يجب علاج التهاب المسالك البولية أثناء الحمل بسرعة. الحمّى أو القشعريرة أو ألم الظهر: استشيري بشكل عاجل (خطر التهاب الكلية).",
    ],
    "preg-itching": [
      "حكّة شديدة (راحة اليدين، باطن القدمين)",
      "الحكّة الشديدة دون طفح، خاصة ليلًا وعلى راحة اليدين أو القدمين، تستدعي البحث عن ركود صفراوي حملي. أبلغي قسم الولادة بسرعة.",
    ],
    "preg-reflux": [
      "ارتجاع أو حرقة في المعدة",
      "سجّلي الظروف. الألم القوي المستمر تحت الأضلاع ليس مجرّد ارتجاع ويجب تقييمه.",
    ],
    "preg-constipation": ["إمساك", "سجّلي المدة والآلام المرافقة؛ اطلبي النصيحة قبل تناول أي علاج."],
    "preg-ligament": [
      "شدّ في الأربطة",
      "الألم القصير المرتبط بالحركة قد يكون شائعًا؛ استشيري إذا أصبح قويًا أو مستمرًا أو رافقته علامات أخرى.",
    ],
    "preg-leg-heaviness": [
      "ثقل في الساقين أو انتفاخ تدريجي في الكاحلين",
      "أبلغي عن التطوّر في المتابعة. انتفاخ ربلة ساق واحدة مع ألم أو انتفاخ مفاجئ يستدعي استشارة عاجلة.",
    ],
    "preg-back": ["ألم أسفل الظهر", "استشيري إذا كان شديدًا أو منتظمًا أو مصحوبًا بحمّى أو تقلّصات أو نزيف أو فقدان سائل."],
    "preg-headache": [
      "صداع شديد أو مستمر",
      "بعد 20 أسبوعًا، قد تستدعي هذه العلامة البحث عن تسمّم الحمل، خاصة مع اضطرابات الرؤية أو الوذمات.",
    ],
    "preg-vision": ["رؤية مشوّشة أو نقاط مضيئة", "اتصلي فورًا بقسم الولادة: قد ترتبط هذه العلامة بتسمّم الحمل."],
    "preg-edema": [
      "انتفاخ مفاجئ في الوجه أو اليدين أو القدمين",
      "الانتفاخ السريع، خاصة مع زيادة الوزن أو الصداع أو اضطراب الرؤية، يجب تقييمه فورًا.",
    ],
    "preg-rib-pain": ["ألم قوي تحت الأضلاع", "قد يكون هذا الألم علامة على تسمّم الحمل ويستدعي استشارة فورية."],
    "preg-late-bleeding": ["نزيف مهبلي", "كل نزيف في الثلث الثاني أو الثالث يستدعي تقييمًا فوريًا في قسم الولادة."],
    "preg-fluid": ["فقدان سائل", "سجّلي الساعة واللون والكمية، ثم اتصلي فورًا بقسم الولادة."],
    "preg-contractions": [
      "تقلّصات منتظمة أو مؤلمة",
      "قبل 37 أسبوعًا أو إذا استمرّت أثناء الراحة، اتصلي فورًا بقسم الولادة.",
    ],
    "preg-movements": [
      "الجنين يتحرّك أقل أو بشكل مختلف",
      "اتصلي فورًا بقسم الولادة ولا تنتظري الغد. لا تعتمدي على جهاز دوبلر منزلي.",
    ],
  },
  en: {
    fatigue: ["Unusual tiredness", "Note when it started, how it affects your activities and any other symptoms."],
    fever: [
      "Fever ≥ 38 °C",
      "A fever needs medical advice, especially during pregnancy or after a fertility procedure.",
    ],
    dizziness: [
      "Dizziness or feeling faint",
      "Lie down safely. Feeling very faint, passing out or bleeding at the same time is an emergency.",
    ],
    breathlessness: [
      "Unusual breathlessness",
      "If it persists at rest, starts suddenly or comes with chest pain, get urgent help.",
    ],
    "chest-pain": ["Chest pain", "Chest pain needs immediate medical assessment."],
    calf: ["Swollen, hard or painful calf", "This sign may point to a blood clot and needs urgent assessment."],
    headache: ["Headache", "Say whether the pain is new, persistent or comes with problems with your vision."],
    emotional: [
      "Anxiety, sadness or distress",
      "Your mental health is part of your care. If you have suicidal thoughts or are in immediate danger, call emergency services now.",
    ],
    "cycle-cramps": ["Period cramps", "Note their link with your period, how long they last and what usually helps."],
    "cycle-pelvic": [
      "Pelvic pain",
      "Sudden, severe or one-sided pain, or pain with feeling faint or a possible pregnancy, must be assessed quickly.",
    ],
    "cycle-heavy-bleeding": [
      "Very heavy periods",
      "Note how many pads or tampons you use, any clots, and any dizziness, paleness or breathlessness.",
    ],
    "cycle-between-bleeding": [
      "Bleeding between periods",
      "Unusual bleeding deserves a check-up, especially if it happens again or after sex.",
    ],
    "cycle-irregular": [
      "Missed or irregular periods",
      "Note the dates and take a pregnancy test if pregnancy is possible.",
    ],
    "cycle-discharge": ["Unusual vaginal discharge", "Note the colour, smell, amount, and any itching, pain or fever."],
    "cycle-itching": [
      "Itching or burning",
      "Avoid self-medicating if the symptom is new, persistent or keeps coming back.",
    ],
    "cycle-dyspareunia": ["Pain during sex", "Note whether the pain is near the entrance or deep, and since when."],
    "cycle-urinary": [
      "Burning when passing urine",
      "See a doctor quickly if you have fever, back pain, blood in your urine or it gets worse.",
    ],
    "pma-injection": [
      "Injection-site reaction",
      "Note redness, swelling and how they change. Contact the centre if the reaction spreads or worries you.",
    ],
    "pma-pelvic": [
      "Pelvic pain or discomfort",
      "Note the side, how it changes and its link with the protocol. Sudden or increasing pain must be assessed quickly.",
    ],
    "pma-emotional": [
      "Emotional load of the pathway",
      "Talk to the team: psychological support can be an integral part of fertility treatment.",
    ],
    "pma-bloating": [
      "Bloating or pelvic heaviness",
      "Watch how it changes and follow your fertility centre's instructions.",
    ],
    "pma-swelling": [
      "Rapidly swelling belly",
      "This can be a sign of ovarian hyperstimulation. Contact your centre without delay if it is getting worse.",
    ],
    "pma-weight": [
      "Rapid weight gain",
      "Note your weight and over how long. Rapid gain with a swollen belly or difficulty breathing needs prompt advice.",
    ],
    "pma-urine": [
      "Much less urine or dark urine",
      "Contact the fertility centre or emergency services immediately: this may be a sign of severe hyperstimulation.",
    ],
    "pma-abdominal-pain": [
      "Abdominal pain after treatment or egg retrieval",
      "Strong, increasing or unrelieved pain, or pain with vomiting, fever or feeling faint, needs urgent advice.",
    ],
    "pma-vomiting": [
      "Severe nausea or vomiting",
      "If you cannot keep fluids down, or vomiting comes with a swollen belly, contact the centre quickly.",
    ],
    "pma-bleeding": [
      "Vaginal bleeding",
      "Follow the instructions given after the procedure. Heavy bleeding, strong pain or feeling faint is an emergency.",
    ],
    "preg-t1-nausea": ["Nausea", "Note which foods and drinks you tolerate and how it affects your day."],
    "preg-t1-vomiting": [
      "Repeated vomiting",
      "See a doctor quickly if you cannot keep fluids down, pass little urine, lose weight or feel very weak.",
    ],
    "preg-t1-breast": ["Breast tenderness", "Common in the first trimester; note any lump, redness or fever."],
    "preg-t1-cramps": [
      "Pulling in the lower belly",
      "Strong, persistent or one-sided pain, or pain with bleeding, must be assessed without delay.",
    ],
    "preg-t1-bleeding": [
      "Vaginal bleeding",
      "Any bleeding in the first trimester needs advice soon; it is an emergency if heavy or with pain, fever or feeling faint.",
    ],
    "preg-t1-one-sided": [
      "Pain on one side",
      "An ectopic pregnancy must be ruled out, especially with bleeding, shoulder-tip pain or feeling faint.",
    ],
    "preg-t1-shoulder": ["Shoulder-tip pain", "This sign, with a possible pregnancy, needs urgent medical advice."],
    "preg-urinary": [
      "Burning or frequent painful urges to pass urine",
      "A urinary infection in pregnancy must be treated quickly. Fever, chills or back pain: seek urgent care (risk of kidney infection).",
    ],
    "preg-itching": [
      "Intense itching (palms, soles of the feet)",
      "Intense itching without a rash, especially at night and on the palms or soles, should be checked for obstetric cholestasis. Tell the maternity unit quickly.",
    ],
    "preg-reflux": [
      "Reflux or heartburn",
      "Note when it happens. A strong, persistent pain under the ribs is not simple reflux and must be assessed.",
    ],
    "preg-constipation": ["Constipation", "Note how long and any pain; ask for advice before taking any treatment."],
    "preg-ligament": [
      "Ligament pain",
      "Brief pain with movement can be common; see a doctor if it becomes strong, persistent or comes with other signs.",
    ],
    "preg-leg-heaviness": [
      "Heavy legs or gradually swollen ankles",
      "Mention the change at your check-up. One swollen, painful calf or sudden swelling needs urgent advice.",
    ],
    "preg-back": [
      "Lower back pain",
      "See a doctor if it is intense, comes and goes regularly, or comes with fever, contractions, bleeding or leaking fluid.",
    ],
    "preg-headache": [
      "Severe or persistent headache",
      "After 20 weeks, this sign may need checking for pre-eclampsia, especially with vision problems or swelling.",
    ],
    "preg-vision": [
      "Blurred vision, flashing lights",
      "Contact the maternity unit immediately: this sign can be linked to pre-eclampsia.",
    ],
    "preg-edema": [
      "Sudden swelling of the face, hands or feet",
      "Rapid swelling, especially with weight gain, headache or vision problems, must be assessed immediately.",
    ],
    "preg-rib-pain": [
      "Strong pain under the ribs",
      "This pain can be a sign of pre-eclampsia and needs immediate advice.",
    ],
    "preg-late-bleeding": [
      "Vaginal bleeding",
      "Any bleeding in the second or third trimester needs immediate assessment at the maternity unit.",
    ],
    "preg-fluid": ["Leaking fluid", "Note the time, colour and amount, then contact the maternity unit immediately."],
    "preg-contractions": [
      "Regular or painful contractions",
      "Before 37 weeks, or if they continue at rest, contact the maternity unit immediately.",
    ],
    "preg-movements": [
      "Baby moving less or differently",
      "Contact the maternity unit immediately and do not wait until tomorrow. Do not rely on a home Doppler.",
    ],
  },
  aeb: {
    fatigue: ["تعب موش عادي", "اكتبي وقتاش بدا، كيفاش أثّر على نهارك والأعراض الأخرى."],
    fever: ["سخانة ≥ 38 °", "السخانة لازمها رأي طبيب، خاصّة في الحمل ولّا بعد إجراء متاع إنجاب."],
    dizziness: ["دوخة ولّا تعب مفاجئ", "اتكّي في بلاصة آمنة. كان التعب قوي، تطيحي ولّا فمّا دم، هذي حالة طارئة."],
    breathlessness: [
      "نفس مقطوع موش عادي",
      "كان يبقى وانتي مرتاحة، يجي فجأة ولّا معاه وجيعة في الصدر، اطلبي معاونة طول.",
    ],
    "chest-pain": ["وجيعة في الصدر", "وجيعة الصدر لازمها طبيب طول."],
    calf: ["بطّة الساق منفوخة، قاسية ولّا توجع", "العلامة هذي تنجّم تكون جلطة ولازمها طبيب بالزربة."],
    headache: ["وجيعة راس", "قولي كان الوجيعة جديدة، تدوم ولّا معاها مشاكل في الشوف."],
    emotional: [
      "قلق، حزن ولّا ضيق",
      "صحّتك النفسية جزء من المتابعة. كان جاوك أفكار انتحار ولّا فمّا خطر توّا، عيّطي للطوارئ طول.",
    ],
    "cycle-cramps": ["وجيعة العادة", "اكتبي علاقتها بالعادة، قدّاش تدوم وشنوّة اللي يفيدك عادةً."],
    "cycle-pelvic": [
      "وجيعة في الكرش اللوطاني",
      "الوجيعة اللي تجي فجأة، قويّة، من جهة وحدة، معاها تعب ولّا تنجّم تكوني حاملة، لازمها طبيب بالزربة.",
    ],
    "cycle-heavy-bleeding": ["عادة برشا قويّة", "قولي قدّاش من فوطة، كان فمّا دم مجمّد، دوخة، صفورة ولّا نفس مقطوع."],
    "cycle-between-bleeding": ["دم بين العادتين", "الدم اللي موش عادي لازمو فحص، خاصّة كان يعاود ولّا يجي بعد العلاقة."],
    "cycle-irregular": ["العادة ما جاتش ولّا موش منتظمة", "اكتبي التواريخ واعملي تحليل حمل كان فمّا احتمال."],
    "cycle-discharge": ["إفرازات موش عادية", "قولي اللون، الريحة، الكمية، وكان فمّا حكّة، وجيعة ولّا سخانة."],
    "cycle-itching": ["حكّة ولّا حرقان", "ما تداويش روحك وحدك كان العرض جديد، يدوم ولّا يعاود."],
    "cycle-dyspareunia": ["وجيعة وقت العلاقة", "اكتبي كان الوجيعة من برّا ولّا من الداخل ومن وقتاش."],
    "cycle-urinary": ["حرقان في البول", "امشي للطبيب بالزربة كان فمّا سخانة، وجيعة في الظهر، دم في البول ولّا زادت."],
    "pma-injection": [
      "ردّة فعل في بلاصة الإبرة",
      "اكتبي الحمورية، النفخة وكيفاش تتطوّر. عيّطي للمركز كان كبرت ولّا قلقتك.",
    ],
    "pma-pelvic": [
      "وجيعة ولّا ثقل في الكرش اللوطاني",
      "اكتبي الجهة، التطوّر والعلاقة بالبروتوكول. الوجيعة المفاجئة ولّا اللي تزيد لازمها طبيب بالزربة.",
    ],
    "pma-emotional": ["الثقل النفسي متاع المسار", "احكي مع الفريق: المساندة النفسية تنجّم تكون جزء من مسار الإنجاب."],
    "pma-bloating": ["نفخة ولّا ثقل في الكرش", "راقبي التطوّر واتبّعي تعليمات مركز الإنجاب."],
    "pma-swelling": ["كرش تنتفخ بالزربة", "العلامة هذي تنجّم تكون فرط تنشيط المبيض. عيّطي للمركز طول كان تزيد."],
    "pma-weight": [
      "زيادة سريعة في الميزان",
      "اكتبي الميزان والمدّة. الزيادة السريعة مع كرش منفوخة ولّا صعوبة في النفس لازمها رأي بالزربة.",
    ],
    "pma-urine": ["البول نقص برشا ولّا غامق", "عيّطي طول لمركز الإنجاب ولّا للطوارئ: تنجّم تكون علامة فرط تنشيط قوي."],
    "pma-abdominal-pain": [
      "وجيعة في الكرش بعد الدواء ولّا السحب",
      "الوجيعة القويّة، اللي تزيد، ما تهداش ولّا معاها تقيّؤ، سخانة ولّا تعب، لازمها رأي بالزربة.",
    ],
    "pma-vomiting": ["غثيان ولّا تقيّؤ قوي", "كان ما عادش تنجّمي تشربي، ولّا التقيّؤ معاه كرش منفوخة، عيّطي للمركز بالزربة."],
    "pma-bleeding": [
      "دم من المهبل",
      "اتبّعي التعليمات اللي عطاوهملك بعد الإجراء. الدم الكثير، الوجيعة القويّة ولّا التعب حالة طارئة.",
    ],
    "preg-t1-nausea": ["غثيان", "اكتبي الماكلة والشراب اللي تتحمّليهم وكيفاش يأثّر على نهارك."],
    "preg-t1-vomiting": [
      "تقيّؤ يعاود",
      "امشي للطبيب بالزربة كان ما عادش تحتفظي بالشراب، تبولي شويّة، تنقص في الميزان ولّا تحسّي روحك ضعيفة برشا.",
    ],
    "preg-t1-breast": ["وجيعة في البزّولة", "عادية في الثلث الأوّل؛ اكتبي كان فمّا كتلة، حمورية ولّا سخانة."],
    "preg-t1-cramps": [
      "شدّة في الكرش اللوطاني",
      "الوجيعة القويّة، اللي تدوم، من جهة وحدة ولّا معاها دم، لازمها طبيب من غير تأخير.",
    ],
    "preg-t1-bleeding": [
      "دم من المهبل",
      "أي دم في الثلث الأوّل لازمو رأي بالزربة؛ وهو حالة طارئة كان كثير ولّا معاه وجيعة، سخانة ولّا تعب.",
    ],
    "preg-t1-one-sided": [
      "وجيعة من جهة وحدة",
      "لازم نثبّتو اللي الحمل موش برّا الرحم، خاصّة مع دم، وجيعة في الكتف ولّا تعب.",
    ],
    "preg-t1-shoulder": ["وجيعة في طرف الكتف", "العلامة هذي مع احتمال حمل لازمها طبيب بالزربة."],
    "preg-urinary": [
      "حرقان في البول ولّا تبول برشا ويوجع",
      "الالتهاب البولي في الحمل لازمو يتداوى بالزربة. السخانة، الرعشة ولّا وجيعة الظهر: امشي للطوارئ (خطر التهاب الكلاوي).",
    ],
    "preg-itching": [
      "حكّة قويّة (كفوف اليدين، تحت الساقين)",
      "الحكّة القويّة من غير حبوب، خاصّة في الليل وفي الكفوف ولّا الساقين، لازمها فحص الكبدة متاع الحمل. قولي للماترنيتي بالزربة.",
    ],
    "preg-reflux": [
      "حموضة ولّا حرقان في المعدة",
      "اكتبي وقتاش تجي. الوجيعة القويّة اللي تدوم تحت الضلوع موش حموضة برك ولازمها فحص.",
    ],
    "preg-constipation": ["قبض", "اكتبي قدّاش يدوم والوجايع اللي معاه؛ اسألي قبل ما تاخذي أي دواء."],
    "preg-ligament": [
      "شدّة في العروق",
      "الوجيعة القصيرة مع الحركة تنجّم تكون عادية؛ امشي للطبيب كان ولّات قويّة، تدوم ولّا معاها علامات أخرى.",
    ],
    "preg-leg-heaviness": [
      "ساقين ثقال ولّا كعوب تنتفخ بالشويّة",
      "قولي على التطوّر في المتابعة. بطّة ساق وحدة منفوخة وتوجع ولّا نفخة مفاجئة لازمها طبيب بالزربة.",
    ],
    "preg-back": [
      "وجيعة في الظهر اللوطاني",
      "امشي للطبيب كان قويّة، تجي وتمشي بانتظام، ولّا معاها سخانة، تقلّصات، دم ولّا ماء.",
    ],
    "preg-headache": [
      "وجيعة راس قويّة ولّا تدوم",
      "بعد 20 جمعة، العلامة هذي تنجّم تحتاج فحص تسمّم الحمل، خاصّة مع مشاكل في الشوف ولّا نفخة.",
    ],
    "preg-vision": ["شوف مضبّب، نقاط تضوي", "عيّطي طول للماترنيتي: العلامة هذي تنجّم تكون مربوطة بتسمّم الحمل."],
    "preg-edema": [
      "نفخة مفاجئة في الوجه، اليدين ولّا الساقين",
      "النفخة السريعة، خاصّة مع زيادة في الميزان، وجيعة راس ولّا مشكل في الشوف، لازمها فحص طول.",
    ],
    "preg-rib-pain": ["وجيعة قويّة تحت الضلوع", "الوجيعة هذي تنجّم تكون علامة تسمّم الحمل ولازمها رأي طول."],
    "preg-late-bleeding": ["دم من المهبل", "أي دم في الثلث الثاني ولّا الثالث لازمو فحص طول في الماترنيتي."],
    "preg-fluid": ["خروج ماء", "اكتبي الوقت، اللون والكمية، وعيّطي طول للماترنيتي."],
    "preg-contractions": ["تقلّصات منتظمة ولّا توجع", "قبل 37 جمعة ولّا كان يدومو وانتي مرتاحة، عيّطي طول للماترنيتي."],
    "preg-movements": [
      "البيبي يتحرّك أقل ولّا موش كيف العادة",
      "عيّطي طول للماترنيتي وما تستنّاش لغدوة. ما تعتمديش على دوبلر الدار.",
    ],
  },
};
