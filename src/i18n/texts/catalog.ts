import { COLLECTIONS, GARDEN_OBJECTS_BY_SLUG } from "@/shared/catalog";
import { ZONES } from "@/shared/garden/engine";
import type { Rarity, ZoneId } from "@/shared/types";
import { LANGUAGE, type Language } from "../core";

/**
 * Garden catalogue in the other languages. French comes from
 * `shared/catalog` (the server's reference); a test checks that every object,
 * collection and zone is translated in every language.
 */
type Entry = [name: string, description: string];
type OtherLanguage = Exclude<Language, "fr">;

export const OBJECT_TEXTS: Record<OtherLanguage, Record<string, Entry>> = {
  ar: {
    "young-olive": ["زيتونة صغيرة", "شجرة صبورة، رمز السلام."],
    daisy: ["أقحوان", "زهرة صغيرة من المروج."],
    lavender: ["خزامى", "عطرها يهدّئ أواخر النهار."],
    "blush-carnation": ["قرنفل وردي", "بتلات مسنّنة بلون وردي فاتح."],
    "garden-lantern": ["فانوس الحديقة", "ضوء هادئ للأمسيات."],
    "poppy-seeds": ["بذور الخشخاش", "تُزرع في خانة فارغة."],
    "sunflower-seeds": ["بذور عبّاد الشمس", "ستصبح أزهار عبّاد شمس كبيرة."],
    poppy: ["خشخاش", "زهرة الحقول ذات البتلات الحريرية."],
    sunflower: ["عبّاد الشمس", "يتبع الضوء طوال النهار."],
    jasmine: ["ياسمين", "عطر أمسيات الصيف التونسية."],
    "stone-birdbath": ["حوض العصافير", "تأتي العصافير لتشرب منه."],
    "garden-bench": ["مقعد الحديقة", "لاستراحة هادئة."],
    "damask-rose": ["الورد الدمشقي", "وردة عريقة بعطر قوي."],
    peony: ["فاوانيا", "زهرة سخية ومشرقة."],
    "fig-tree": ["شجرة التين", "أوراقها العريضة تمنح الظل."],
    butterfly: ["فراشة", "تتنقّل من زهرة إلى زهرة."],
    rabbit: ["أرنب", "هادئ، يحب المروج."],
    "wooden-bridge": ["جسر صغير", "لعبور الحوض."],
    "flower-arch": ["قوس مزهر", "مدخل مغطّى بالأزهار."],
    bougainvillea: ["جهنمية", "شلالات من الألوان على الجدران البيضاء."],
    "lemon-tree": ["شجرة الليمون", "أزهارها تعطّر البستان كلّه."],
    songbird: ["قرقف", "يغرّد عند طلوع النهار."],
    "garden-pond": ["حوض ماء", "ماء هادئ تنعكس فيه السماء."],
    gazebo: ["كشك", "مأوى أنيق في قلب الحديقة."],
    "zellige-fountain": ["نافورة الزليج", "نافورة ببلاط مزجّج أخضر مزرق وذهبي."],
    chamomile: ["بابونج", "أزهار بيضاء صغيرة بقلب ذهبي."],
    "climbing-rose": ["ورد متسلّق", "يلتفّ بلطف حول الأقواس."],
    "confidence-bench": ["مقعد الأسرار", "مقعد لشخصين، في الظل."],
    "orange-blossom": ["شجرة النارنج", "شجرة زهر البرتقال."],
    "golden-lantern": ["فانوس ذهبي", "ضوء دافئ يسهر."],
    mint: ["نعناع", "منعش ومعمّر."],
    sage: ["مريمية", "أوراقها المخملية زكية الرائحة."],
    willow: ["صفصاف", "تنحني أغصانه نحو الماء."],
    "dawn-arch": ["قوس الفجر", "قوس أخضر مزرق يلتقط أول ضوء."],
    rosemary: ["إكليل الجبل", "عشبة قوية وعطرة."],
    iris: ["سوسن", "ممشوق، بلون أزرق عميق."],
    "stone-path-bird": ["هدهد", "طائر متوّج، مألوف في غابات الزيتون."],
    "ancient-olive": ["زيتونة معمّرة", "شجرة معقّدة الجذع عبرت المواسم."],
  },
  en: {
    "young-olive": ["Young olive tree", "A patient tree, a symbol of peace."],
    daisy: ["Daisy", "A small meadow flower."],
    lavender: ["Lavender", "Its scent soothes the end of the day."],
    "blush-carnation": ["Blush carnation", "Frilled petals in a soft blush."],
    "garden-lantern": ["Garden lantern", "A soft light for the evenings."],
    "poppy-seeds": ["Poppy seeds", "Plant them in a free spot."],
    "sunflower-seeds": ["Sunflower seeds", "They will grow into tall sunflowers."],
    poppy: ["Poppy", "A field flower with silky petals."],
    sunflower: ["Sunflower", "It follows the light all day."],
    jasmine: ["Jasmine", "The scent of Tunisian summer evenings."],
    "stone-birdbath": ["Birdbath", "Birds come here to drink."],
    "garden-bench": ["Garden bench", "For a quiet break."],
    "damask-rose": ["Damask rose", "An old rose with an intense scent."],
    peony: ["Peony", "Generous and bright."],
    "fig-tree": ["Fig tree", "Its broad leaves give shade."],
    butterfly: ["Butterfly", "It flits from flower to flower."],
    rabbit: ["Rabbit", "Shy, it loves the meadows."],
    "wooden-bridge": ["Little bridge", "To cross the pond."],
    "flower-arch": ["Flower arch", "An entrance covered in flowers."],
    bougainvillea: ["Bougainvillea", "Cascades of colour on white walls."],
    "lemon-tree": ["Lemon tree", "Its blossoms scent the whole orchard."],
    songbird: ["Blue tit", "It sings at daybreak."],
    "garden-pond": ["Pond", "Calm water reflecting the sky."],
    gazebo: ["Kiosk", "An elegant shelter in the heart of the garden."],
    "zellige-fountain": ["Zellige fountain", "A fountain with teal and gold glazed tiles."],
    chamomile: ["Chamomile", "Small white flowers with a golden heart."],
    "climbing-rose": ["Climbing rose", "It gently winds around the arches."],
    "confidence-bench": ["Bench for two", "A bench for confidences, in the shade."],
    "orange-blossom": ["Bitter orange tree", "The tree of orange blossom."],
    "golden-lantern": ["Golden lantern", "A warm light keeping watch."],
    mint: ["Mint", "Fresh and hardy."],
    sage: ["Sage", "Its velvety leaves smell lovely."],
    willow: ["Willow", "Its branches lean towards the water."],
    "dawn-arch": ["Dawn arch", "A teal arch that catches the first light."],
    rosemary: ["Rosemary", "A sturdy, fragrant herb."],
    iris: ["Iris", "Slender, deep blue."],
    "stone-path-bird": ["Hoopoe", "A crowned bird, at home in olive groves."],
    "ancient-olive": ["Ancient olive tree", "A gnarled tree that has seen many seasons."],
  },
  aeb: {
    "young-olive": ["زيتونة صغيرة", "شجرة صبورة، رمز السلام."],
    daisy: ["أقحوان", "نوّارة صغيرة متاع الربيع."],
    lavender: ["خزامى", "ريحتها تريّح في آخر النهار."],
    "blush-carnation": ["قرنفل وردي", "ورقاتها مقصّصة بلون وردي خفيف."],
    "garden-lantern": ["فنار الجنينة", "ضوء خفيف للعشيّات."],
    "poppy-seeds": ["زريعة بوقرعون", "ازرعها في خانة فارغة."],
    "sunflower-seeds": ["زريعة عبّاد الشمس", "باش تولّي عبّاد شمس كبار."],
    poppy: ["بوقرعون", "نوّارة الحقول بورقات كيف الحرير."],
    sunflower: ["عبّاد الشمس", "يتبّع في الشمس النهار الكل."],
    jasmine: ["ياسمين", "ريحة عشيّات الصيف في تونس."],
    "stone-birdbath": ["فسقية العصافير", "العصافير يجيو يشربو منها."],
    "garden-bench": ["بنك الجنينة", "باش ترتاح بالهدوء."],
    "damask-rose": ["ورد عربي", "وردة قديمة وريحتها قوية."],
    peony: ["فاوانيا", "نوّارة كبيرة ومنوّرة."],
    "fig-tree": ["كرمة", "ورقها العريض يعطي الظلّ."],
    butterfly: ["فرططو", "يتنقّل من نوّارة لنوّارة."],
    rabbit: ["أرنب", "ساكت، يحبّ الربيع."],
    "wooden-bridge": ["قنطرة صغيرة", "باش تقطع الجابية."],
    "flower-arch": ["قوس بالنوّار", "مدخل مغطّي بالنوّار."],
    bougainvillea: ["مجنونة", "ألوان تطيح على الحيوط البيض."],
    "lemon-tree": ["شجرة القارص", "نوّارها يعطّر الجنان الكل."],
    songbird: ["عصفورة", "تغنّي مع طلوع النهار."],
    "garden-pond": ["جابية", "ماء هادي تبان فيه السماء."],
    gazebo: ["كشك", "مخبى مزيان في وسط الجنينة."],
    "zellige-fountain": ["فسقية بالزليج", "فسقية بالزليج الأخضر والذهبي."],
    chamomile: ["بابونج", "نوّار أبيض صغير وقلبو ذهبي."],
    "climbing-rose": ["ورد طلّاع", "يتلفّ بالشويّة على الأقواس."],
    "confidence-bench": ["بنك الأسرار", "بنك لزوز، في الظلّ."],
    "orange-blossom": ["شجرة النارنج", "شجرة الزهر."],
    "golden-lantern": ["فنار ذهبي", "ضوء دافي يسهر."],
    mint: ["نعناع", "منعش وديما حيّ."],
    sage: ["سالمية", "ورقها كيف القطيفة وريحتها بنينة."],
    willow: ["صفصاف", "فروعو تميل على الماء."],
    "dawn-arch": ["قوس الفجر", "قوس أخضر يلقط أوّل ضوء."],
    rosemary: ["إكليل", "عشبة صحيحة وريحتها زكية."],
    iris: ["سوسن", "طويل ورقيق، بلون أزرق غامق."],
    "stone-path-bird": ["هدهد", "طير بتاج، يعيش في غابات الزيتون."],
    "ancient-olive": ["زيتونة عتيقة", "شجرة قديمة عدّات برشا مواسم."],
  },
};

export const COLLECTION_TEXTS: Record<OtherLanguage, Record<string, Entry>> = {
  ar: {
    first_steps: ["الخطوات الأولى", "عناصر البداية لكل حديقة."],
    bloom: ["حديقة بلوم", "أزهار وأشجار وملاجئ الحديقة المتوسطية."],
    mother: ["حديقة الأمهات", "مجموعة لطيفة بعطر زهر البرتقال والبابونج."],
    renewal: ["حديقة التجدّد", "أعشاب عطرية وضوء الصباح."],
    wisdom: ["حديقة الحكمة", "زيتون وسوسن وحجارة عتيقة."],
  },
  en: {
    first_steps: ["First steps", "The starting pieces of every garden."],
    bloom: ["Bloom garden", "Flowers, trees and shelters of the Mediterranean garden."],
    mother: ["Mothers' garden", "A gentle collection scented with orange blossom and chamomile."],
    renewal: ["Garden of renewal", "Aromatic herbs and morning light."],
    wisdom: ["Garden of wisdom", "Olive trees, irises and weathered stones."],
  },
  aeb: {
    first_steps: ["أوّل الخطوات", "حاجات البداية لكل جنينة."],
    bloom: ["جنينة بلوم", "نوّار وشجر ومخابي الجنينة المتوسطية."],
    mother: ["جنينة الأمّهات", "مجموعة رقيقة بريحة الزهر والبابونج."],
    renewal: ["جنينة التجديد", "عشوب ريحتها زكية وضوء الصباح."],
    wisdom: ["جنينة الحكمة", "زيتون وسوسن وحجر قديم."],
  },
};

export const ZONE_TEXTS: Record<OtherLanguage, Record<ZoneId, string>> = {
  ar: { meadow: "المرج", orchard: "البستان", grove: "الأيكة", pond: "الحوض", terrace: "الشرفة" },
  en: { meadow: "Meadow", orchard: "Orchard", grove: "Grove", pond: "Pond", terrace: "Terrace" },
  aeb: { meadow: "الربيع", orchard: "الجنان", grove: "الغابة الصغيرة", pond: "الجابية", terrace: "التراس" },
};

const RARITY_TEXTS: Record<Language, Record<Rarity, string>> = {
  fr: { common: "Commun", rare: "Rare", epic: "Épique", legendary: "Légendaire" },
  ar: { common: "عادي", rare: "نادر", epic: "ملحمي", legendary: "أسطوري" },
  en: { common: "Common", rare: "Rare", epic: "Epic", legendary: "Legendary" },
  aeb: { common: "عادي", rare: "نادر", epic: "مميّز برشا", legendary: "أسطوري" },
};

export function objectName(slug: string): string {
  if (LANGUAGE !== "fr") {
    const entry = OBJECT_TEXTS[LANGUAGE][slug];
    if (entry) return entry[0];
  }
  return GARDEN_OBJECTS_BY_SLUG.get(slug)?.name ?? slug;
}

export function objectDescription(slug: string): string {
  if (LANGUAGE !== "fr") {
    const entry = OBJECT_TEXTS[LANGUAGE][slug];
    if (entry) return entry[1];
  }
  return GARDEN_OBJECTS_BY_SLUG.get(slug)?.description ?? "";
}

export function collectionName(slug: string): string {
  if (LANGUAGE !== "fr") {
    const entry = COLLECTION_TEXTS[LANGUAGE][slug];
    if (entry) return entry[0];
  }
  return COLLECTIONS.find((collection) => collection.slug === slug)?.name ?? slug;
}

export function collectionDescription(slug: string): string {
  if (LANGUAGE !== "fr") {
    const entry = COLLECTION_TEXTS[LANGUAGE][slug];
    if (entry) return entry[1];
  }
  return COLLECTIONS.find((collection) => collection.slug === slug)?.description ?? "";
}

export function zoneName(id: ZoneId): string {
  if (LANGUAGE !== "fr") return ZONE_TEXTS[LANGUAGE][id];
  return ZONES.find((zone) => zone.id === id)?.name ?? id;
}

export function rarityLabel(rarity: Rarity): string {
  return RARITY_TEXTS[LANGUAGE][rarity];
}
