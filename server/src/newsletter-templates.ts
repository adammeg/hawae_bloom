import type { NewsletterText } from "./newsletter";

/**
 * First issues, offered in the dashboard as a starting point: the administrator
 * reads, edits and sends them; nothing goes out by itself. Medical sentences
 * repeat the approved sheets (Ramadan guide, cervical screening, breast changes).
 * Both languages approved by the medical lead on 24/12/2026.
 *
 * The subject and the first lines show on a locked phone: they stay neutral.
 */
export type NewsletterTemplate = NewsletterText & {
  id: string;
  /** Suggested moment, in French, shown in the dashboard. */
  when: string;
  translations: { aeb: NewsletterText };
};

export const NEWSLETTER_TEMPLATES: NewsletterTemplate[] = [
  {
    id: "welcome",
    when: "Le jour de l'ouverture",
    subject: "Bienvenue chez Bloom",
    body: `Bonjour,

Merci d'avoir rejoint Hawae Bloom. L'application vous accompagne à votre rythme, en français et en tounsi.

## Trois gestes pour bien commencer

- Choisissez votre accompagnement dans votre espace : il s'adapte à votre situation et se change à tout moment.
- Remplissez « Mon dossier » : groupe sanguin, allergies, traitements. Vous l'aurez toujours sur vous en consultation.
- Ouvrez votre jardin et faites votre première mission. Chaque découverte ajoute un objet à votre jardin.

## Ce qui est privé le reste

Vos dates, vos symptômes et vos notes restent sur votre téléphone. Dans les Réglages, vous pouvez aussi verrouiller l'application avec un code.

## Une chose importante

Bloom vous informe et vous aide à préparer vos rendez-vous. L'application ne remplace pas un médecin ou une sage-femme. En cas d'urgence en Tunisie, appelez le 190.

À bientôt,
L'équipe Hawae Bloom`,
    translations: {
      aeb: {
        subject: "مرحبا بيك في بلوم",
        body: `عسلامة،

يعيّشك خاطرك جيت معانا في Hawae Bloom. التطبيقة تمشي معاك على قدّك، بالتونسي وبالفرنساوي.

## ثلاثة حاجات باش تبدا مليح

- اختار المرافقة متاعك في بلاصتك: تتأقلم مع حالتك، وتنجّم تبدّلها وقت اللي تحب.
- عمّر « الملف متاعي »: فصيلة الدم، الحساسية، الدواء. هكّا يكون ديما معاك في الاستشارة.
- حلّ الجنينة متاعك واعمل أوّل مهمة. كل حاجة تكتشفها تزيد حاجة في الجنينة.

## الحاجات الخاصّة تقعد خاصّة

تواريخك وأعراضك وملاحظاتك يقعدو في تليفونك. ومن الإعدادات، تنجّم زادة تسكّر التطبيقة بكود.

## حاجة مهمة

بلوم تعطيك معلومات وتعاونك تحضّر المواعيد متاعك. ما تعوّضش الطبيب ولّا القابلة. كي تكون حالة استعجالية في تونس، عيّط للـ 190.

نتقابلو قريب،
فريق Hawae Bloom`,
      },
    },
  },
  {
    id: "ramadan",
    when: "Quelques jours avant Ramadan",
    subject: "Préparer Ramadan en douceur",
    body: `Bonjour,

Ramadan approche. Voici quelques repères pour le préparer tranquillement, et savoir quand demander conseil.

## Pour toutes

- Ne sautez pas le s'hour.
- Buvez de l'eau régulièrement entre la rupture du jeûne et l'aube.
- Limitez le café, le thé et les aliments très salés ou très sucrés.
- Reposez-vous aux heures chaudes.

## Parlez-en à votre médecin ou à votre sage-femme avant de jeûner

- Si vous êtes enceinte ou si vous allaitez : vous pouvez ne pas jeûner. La décision se prend avec votre équipe.
- Si vous avez un diabète : les traitements et leurs horaires doivent souvent être adaptés. Enceinte avec un diabète, le jeûne est déconseillé.
- Si vous prenez un traitement tous les jours : ne changez rien sans avis.

## Si vous prenez la pilule

Choisissez une heure entre l'iftar et le s'hour et gardez-la tout le mois. Pour changer d'heure, avancez la prise plutôt que de la retarder. Certaines pilules tolèrent peu de retard : demandez à votre pharmacien.

## Arrêtez le jeûne et demandez un avis

- vertiges, malaise ou faiblesse inhabituelle ;
- urines très foncées ou très rares, maux de tête qui persistent ;
- vomissements répétés ou fièvre ;
- enceinte : bébé qui bouge moins, contractions, saignement ou perte de liquide.

Le guide complet est dans l'application : Mes parcours, puis Ramadan.

L'équipe Hawae Bloom`,
    translations: {
      aeb: {
        subject: "حضّر رمضان على راحتك",
        body: `عسلامة،

رمضان قرب. هاذم شويّة نصايح باش تحضّرلو على راحتك، وتعرف وقتاش تشاور.

## للناس الكل

- ما تخلّيش السحور.
- اشرب الماء شويّة بشويّة بين المغرب والفجر.
- نقّص من القهوة والتاي والماكلة المالحة ولّا الحلوة برشا.
- ارتاح في وقت السخانة.

## احكي مع الطبيب ولّا القابلة قبل ما تصوم

- كان حامل ولّا ترضّع: من حقّك ما تصومش. القرار تاخذو مع الفريق متاعك.
- كان عندك السكّر: عادةً لازم الدواء ولّا أوقاتو يتبدّلو. حامل وعندك السكّر، ما ننصحوش بالصوم.
- كان تاخذ دواء كل يوم: ما تبدّل شي من غير رأي طبّي.

## كان تاخذ حرابش منع الحمل

اختار وقت بين المغرب والسحور وشدّو الشهر الكل. باش تبدّل الوقت، قدّم الحربوشة وما توخّرهاش. فمّا حرابش ما يحملوش التأخير: اسأل الصيدلي.

## افطر واطلب رأي طبّي كان فمّا

- دوخة، تعب كبير ولّا ضعف موش متاع العادة؛
- بول غامق برشا ولّا قليل برشا، وجيعة راس ما تتعدّاش؛
- تقيّا متكرّر ولّا سخانة؛
- حامل: البيبي ولّى يتحرّك أقل، تقلّصات، دم ولّا ماء نازل.

الدليل الكل في التطبيقة: مراحل حياتي، ومن بعد رمضان.

فريق Hawae Bloom`,
      },
    },
  },
  {
    id: "time-for-you",
    when: "Mi-février",
    subject: "Un moment rien que pour vous",
    body: `Bonjour,

Ce mois-ci, on vous propose de prendre quelques minutes pour vous, au calme.

## Des outils pour mettre des mots

Certaines questions sont difficiles à poser, même à son médecin. Dans l'onglet Intimité, vous pouvez :

- faire le point sur ce qui vous préoccupe, sans note ni diagnostic ;
- préparer vos questions pour une consultation ;
- démêler le vrai du faux ;
- suivre un exercice de respiration ou de relâchement.

## Avoir mal n'est pas une fatalité

Une douleur forte ou qui revient a souvent une cause que l'on peut soigner. Quand la pénétration fait peur ou fait mal, « Le chemin du jasmin » propose cinq étapes douces, sans jamais forcer. Il accompagne une consultation, il ne la remplace pas.

## En consultation, vous pouvez

- demander que l'on vous explique chaque geste ;
- refuser un examen, ou l'arrêter ;
- venir avec une personne de confiance.

Vos réponses et vos notes restent sur votre téléphone. En cas de violence, le 1899 écoute et oriente. En danger immédiat, appelez le 197.

L'équipe Hawae Bloom`,
    translations: {
      aeb: {
        subject: "وقت ليك إنتي برك",
        body: `عسلامة،

الشهر هذا، نقترحو عليك تاخذ كم من دقيقة لروحك، في الرياض.

## أدوات باش تلقى الكلام

فمّا أسئلة صعيب نسألوها، حتى للطبيب. في الحياة الحميمة، تنجّم:

- تشوف وين واصل في اللي شاغل بالك، من غير عدد ومن غير تشخيص؛
- تحضّر أسئلتك للاستشارة؛
- تعرف الصحيح من الغالط؛
- تعمل تمرين تنفّس ولّا ترخية.

## الوجيعة موش مكتوب

وجيعة قويّة ولّا ترجع، عادةً عندها سبب ينجّم يتعالج. كي الدخول يخوّف ولّا يوجع، « ثنيّة الياسمين » فيها خمسة مراحل بالشويّة، من غير سيف. تمشي مع الاستشارة الطبّية، ما تعوّضهاش.

## في الاستشارة، تنجّم

- تطلب باش يفسّرولك كل حركة؛
- ترفض الفحص، ولّا توقّفو؛
- تجي مع حدّ تثق فيه.

إجاباتك وملاحظاتك يقعدو في تليفونك. كان فمّا عنف، الـ 1899 يسمعك ويوجّهك. وكان فمّا خطر توّا، عيّط للـ 197.

فريق Hawae Bloom`,
      },
    },
  },
  {
    id: "march-8",
    when: "Le 8 mars",
    subject: "8 mars : un rendez-vous avec vous-même",
    body: `Bonjour,

Aujourd'hui, on célèbre les femmes. Et si vous en profitiez pour prendre un rendez-vous que vous repoussez depuis longtemps ?

## Le dépistage du col de l'utérus

En Tunisie, il est conseillé de 25 à 65 ans, par frottis ou par test HPV. Il permet de trouver et de soigner des lésions avant qu'elles ne deviennent un cancer. Demandez au centre de santé de base, à votre médecin ou à votre sage-femme.

## Vos seins

Les connaître aide à remarquer un changement. Une mammographie est le plus souvent proposée tous les deux ans à partir de 50 ans, et plus tôt en cas d'antécédents dans la famille. Consultez sans attendre si vous remarquez :

- une boule nouvelle qui reste après les règles ;
- une peau qui se creuse ou reste rouge ;
- un écoulement du mamelon, surtout avec du sang ;
- une grosseur sous l'aisselle.

## Le vaccin HPV pour votre fille

Il est gratuit pour les filles de 12 ans, à l'école ou au centre de santé de base. Il ne remplace pas le dépistage plus tard.

## Un petit geste maintenant

Ouvrez Bloom, puis Mes rappels : programmez votre rendez-vous. Et envoyez ce message à une femme que vous aimez.

L'équipe Hawae Bloom`,
    translations: {
      aeb: {
        subject: "8 مارس: موعد مع روحك",
        body: `عسلامة،

اليوم نحتفلو بالنساء. وعلاش ما تاخذش موعد عندك برشا وإنتي توخّر فيه؟

## الكشف على سرطان عنق الرحم

في تونس، منصوح بيه من 25 لـ 65 سنة، بالفروتي ولّا بتحليل HPV. يخلّينا نلقاو الآفات ونداويوها قبل ما تولّي سرطان. اسأل في مركز الصحّة الأساسية، الطبيب ولّا القابلة.

## البزّولة متاعك

كي تعرفها، تنجّم تلاحظ أي تبديل. الماموغرافي يقترحوها عادةً كل عامين من 50 سنة، وقبل كان فمّا سوابق في العايلة. استشير من غير ما تستنّى كان لاحظت:

- كعبورة جديدة تبقى بعد العادة؛
- جلدة تتجبد للداخل ولّا حمورية ما تمشيش؛
- حاجة تخرج من راس البزّولة، خاصّة كان فيها دم؛
- كعبورة تحت الإبط.

## تلقيح HPV لبنتك

مجاني للبنات اللي عمرهم 12 سنة، في المكتب ولّا في مركز الصحّة الأساسية. وما يعوّضش الكشف من بعد.

## حركة صغيرة توّا

حلّ بلوم، ومن بعد التذكيرات متاعي: برمج موعدك. وابعث الرسالة هذي لمرا تحبّها.

فريق Hawae Bloom`,
      },
    },
  },
];
