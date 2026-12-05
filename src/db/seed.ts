/* eslint-disable no-console */
import "dotenv/config";
import { db } from "./index";
import {
  activities,
  adminUsers,
  faqs,
  foodCategories,
  foodItems,
  galleryImages,
  homeSections,
  packageActivities,
  packages,
  websiteSettings,
} from "./schema";
import { hashPassword } from "../lib/password";

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "iissma42@gmail.com").toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Agafay@2025";
const ADMIN_NAME = process.env.ADMIN_NAME ?? "Agafay Hamdan Desert";

type Tri = { fr: string; en: string; ar: string };

const IMG = {
  hero: "/images/hero-agafay.jpg",
  camel: "/images/camel-trek.jpg",
  quad: "/images/quad-adventure.jpg",
  buggy: "/images/buggy-desert.jpg",
  tea: "/images/moroccan-tea.jpg",
  dinner: "/images/desert-dinner.jpg",
};

const ACTIVITY_SEED: Array<{
  slug: string;
  icon: string;
  duration: number;
  image: string;
  title: Tri;
  description: Tri;
  highlights: Tri[];
}> = [
  {
    slug: "promenade-a-dos-de-chameau",
    icon: "camel",
    duration: 60,
    image: IMG.camel,
    title: { fr: "Promenade à dos de chameau", en: "Camel ride", ar: "جولة على ظهر الجمل" },
    description: {
      fr: "Balade traditionnelle à dos de chameau dans le désert d'Agafay. Une expérience authentique et paisible, au rythme des caravanes, avec photos souvenirs incluses.",
      en: "Traditional camel ride across the Agafay desert. A peaceful, authentic experience at caravan pace, with souvenir photos included.",
      ar: "جولة تقليدية على ظهر الجمل في صحراء أكافاي. تجربة أصيلة وهادئة على إيقاع القوافل مع صور تذكارية.",
    },
    highlights: [
      { fr: "Balade traditionnelle à dos de chameau", en: "Traditional camel ride", ar: "جولة تقليدية على ظهر الجمل" },
      { fr: "Découverte du désert", en: "Discovery of the desert", ar: "اكتشاف الصحراء" },
      { fr: "Photos souvenirs", en: "Souvenir photos", ar: "صور تذكارية" },
      { fr: "Expérience authentique", en: "Authentic experience", ar: "تجربة أصيلة" },
    ],
  },
  {
    slug: "excursion-en-quad",
    icon: "quad",
    duration: 60,
    image: IMG.quad,
    title: { fr: "Excursion en quad", en: "Quad excursion", ar: "رحلة بالدراجة الرباعية" },
    description: {
      fr: "Aventure en quad à travers les pistes du désert d'Agafay. Exploration des paysages, sensations garanties et accompagnement selon les conditions de l'activité.",
      en: "Quad adventure across the Agafay desert trails. Landscape exploration, guaranteed thrills and supervision depending on activity conditions.",
      ar: "مغامرة بالدراجة الرباعية عبر مسالك صحراء أكافاي. استكشاف المناظر وإثارة مضمونة ومرافقة حسب ظروف النشاط.",
    },
    highlights: [
      { fr: "Aventure en quad dans le désert", en: "Quad adventure in the desert", ar: "مغامرة بالدراجة الرباعية في الصحراء" },
      { fr: "Exploration des paysages", en: "Landscape exploration", ar: "استكشاف المناظر الطبيعية" },
      { fr: "Accompagnement selon les conditions", en: "Supervision depending on conditions", ar: "مرافقة حسب الظروف" },
      { fr: "Expérience pleine de sensations", en: "Thrilling experience", ar: "تجربة مليئة بالإثارة" },
    ],
  },
  {
    slug: "buggy-dans-le-desert",
    icon: "buggy",
    duration: 60,
    image: IMG.buggy,
    title: { fr: "Buggy dans le désert", en: "Desert buggy", ar: "سيارة الباغي في الصحراء" },
    description: {
      fr: "Aventure en buggy sur les pistes du désert. Découvrez les reliefs d'Agafay en toute stabilité, idéal en duo ou en famille.",
      en: "Buggy adventure on the desert tracks. Explore the Agafay reliefs in full stability, ideal for two or families.",
      ar: "مغامرة بسيارة الباغي على مسالك الصحراء. اكتشف تضاريس أكافاي بثبات تام، مثالية للثنائي أو العائلة.",
    },
    highlights: [
      { fr: "Aventure en buggy", en: "Buggy adventure", ar: "مغامرة بالباغي" },
      { fr: "Découverte des pistes du désert", en: "Desert tracks discovery", ar: "اكتشاف مسالك الصحراء" },
      { fr: "Exploration des paysages d'Agafay", en: "Agafay landscapes exploration", ar: "استكشاف مناظر أكافاي" },
    ],
  },
  {
    slug: "experience-du-the-marocain",
    icon: "tea",
    duration: 45,
    image: IMG.tea,
    title: { fr: "Expérience du thé marocain", en: "Moroccan tea experience", ar: "تجربة الشاي المغربي" },
    description: {
      fr: "Thé à la menthe traditionnel préparé devant vous, sous la tente caïdale. Hospitalité marocaine et espace de détente face au désert.",
      en: "Traditional mint tea prepared in front of you under the caïdal tent. Moroccan hospitality and a relaxation area facing the desert.",
      ar: "شاي بالنعناع تقليدي يُحضَّر أمامكم تحت الخيمة. ضيافة مغربية وفضاء للاسترخاء أمام الصحراء.",
    },
    highlights: [
      { fr: "Thé à la menthe traditionnel", en: "Traditional mint tea", ar: "شاي بالنعناع تقليدي" },
      { fr: "Hospitalité marocaine", en: "Moroccan hospitality", ar: "ضيافة مغربية" },
      { fr: "Espace de détente dans le désert", en: "Relaxation area in the desert", ar: "فضاء للاسترخاء في الصحراء" },
    ],
  },
  {
    slug: "gastronomie-marocaine",
    icon: "food",
    duration: 90,
    image: IMG.dinner,
    title: { fr: "Gastronomie marocaine", en: "Moroccan gastronomy", ar: "فن الطبخ المغربي" },
    description: {
      fr: "Petit-déjeuner marocain, déjeuner traditionnel ou dîner aux lanternes. Spécialités locales préparées au camp et servies dans le désert.",
      en: "Moroccan breakfast, traditional lunch or lantern-lit dinner. Local specialities prepared at the camp and served in the desert.",
      ar: "فطور مغربي أو غداء تقليدي أو عشاء على ضوء الفوانيس. أطباق محلية تُحضَّر في المخيم وتُقدَّم في الصحراء.",
    },
    highlights: [
      { fr: "Petit-déjeuner marocain", en: "Moroccan breakfast", ar: "فطور مغربي" },
      { fr: "Déjeuner traditionnel", en: "Traditional lunch", ar: "غداء تقليدي" },
      { fr: "Dîner marocain", en: "Moroccan dinner", ar: "عشاء مغربي" },
      { fr: "Spécialités locales", en: "Local specialities", ar: "أطباق محلية" },
    ],
  },
  {
    slug: "experience-au-coucher-du-soleil",
    icon: "sunset",
    duration: 120,
    image: IMG.hero,
    title: { fr: "Expérience au coucher du soleil", en: "Sunset experience", ar: "تجربة غروب الشمس" },
    description: {
      fr: "Le meilleur moment du désert : lumière dorée sur les dunes de pierre, photos inoubliables et moment de détente face à l'Atlas.",
      en: "The best moment in the desert: golden light on the stone dunes, unforgettable photos and a relaxing moment facing the Atlas.",
      ar: "أجمل لحظات الصحراء: ضوء ذهبي على الكثبان الصخرية وصور لا تُنسى ولحظة استرخاء أمام جبال الأطلس.",
    },
    highlights: [
      { fr: "Découverte du coucher du soleil", en: "Sunset discovery", ar: "مشاهدة غروب الشمس" },
      { fr: "Photos dans le désert", en: "Photos in the desert", ar: "صور في الصحراء" },
      { fr: "Moment de détente", en: "Relaxing moment", ar: "لحظة استرخاء" },
    ],
  },
];

const PACKAGE_SEED: Array<{
  slug: string;
  duration: number;
  image: string;
  badge: string | null;
  activities: string[];
  title: Tri;
  description: Tri;
  includes: Tri[];
}> = [
  {
    slug: "decouverte-du-desert",
    duration: 60,
    image: IMG.camel,
    badge: null,
    activities: ["promenade-a-dos-de-chameau", "experience-du-the-marocain"],
    title: { fr: "Découverte du désert", en: "Desert discovery", ar: "اكتشاف الصحراء" },
    description: {
      fr: "Une heure pour goûter à l'essentiel d'Agafay : une balade à dos de chameau et un thé marocain traditionnel.",
      en: "One hour to taste the essence of Agafay: a camel ride and traditional Moroccan tea.",
      ar: "ساعة لتذوق جوهر أكافاي: جولة على ظهر الجمل وشاي مغربي تقليدي.",
    },
    includes: [
      { fr: "Balade à dos de chameau", en: "Camel ride", ar: "جولة على ظهر الجمل" },
      { fr: "Thé marocain traditionnel", en: "Traditional Moroccan tea", ar: "شاي مغربي تقليدي" },
      { fr: "Photos souvenirs", en: "Souvenir photos", ar: "صور تذكارية" },
    ],
  },
  {
    slug: "aventure-en-quad",
    duration: 60,
    image: IMG.quad,
    badge: "bestseller",
    activities: ["excursion-en-quad", "experience-du-the-marocain"],
    title: { fr: "Aventure en quad", en: "Quad adventure", ar: "مغامرة بالدراجة الرباعية" },
    description: {
      fr: "Sensations et poussière dorée : une excursion en quad dans le désert suivie d'un thé marocain au camp.",
      en: "Thrills and golden dust: a quad excursion in the desert followed by Moroccan tea at the camp.",
      ar: "إثارة وغبار ذهبي: رحلة بالدراجة الرباعية في الصحراء يتبعها شاي مغربي في المخيم.",
    },
    includes: [
      { fr: "Excursion en quad", en: "Quad excursion", ar: "رحلة بالدراجة الرباعية" },
      { fr: "Thé marocain", en: "Moroccan tea", ar: "شاي مغربي" },
      { fr: "Découverte du désert", en: "Desert discovery", ar: "اكتشاف الصحراء" },
    ],
  },
  {
    slug: "aventure-en-buggy",
    duration: 60,
    image: IMG.buggy,
    badge: null,
    activities: ["buggy-dans-le-desert", "experience-du-the-marocain"],
    title: { fr: "Aventure en buggy", en: "Buggy adventure", ar: "مغامرة بالباغي" },
    description: {
      fr: "Le buggy, stable et fun, pour explorer les pistes d'Agafay à deux ou en famille, avec thé marocain traditionnel.",
      en: "The buggy, stable and fun, to explore Agafay tracks as a pair or family, with traditional Moroccan tea.",
      ar: "الباغي، ثابت وممتع، لاستكشاف مسالك أكافاي ثنائياً أو عائلياً مع شاي مغربي تقليدي.",
    },
    includes: [
      { fr: "Expérience en buggy", en: "Buggy experience", ar: "تجربة بالباغي" },
      { fr: "Exploration du désert", en: "Desert exploration", ar: "استكشاف الصحراء" },
      { fr: "Thé marocain traditionnel", en: "Traditional Moroccan tea", ar: "شاي مغربي تقليدي" },
    ],
  },
  {
    slug: "hospitalite-marocaine",
    duration: 150,
    image: IMG.tea,
    badge: null,
    activities: ["promenade-a-dos-de-chameau", "experience-du-the-marocain", "gastronomie-marocaine"],
    title: { fr: "Hospitalité marocaine", en: "Moroccan hospitality", ar: "الضيافة المغربية" },
    description: {
      fr: "L'expérience complète du camp : balade à dos de chameau, thé marocain, repas traditionnel et espace de détente dans le désert.",
      en: "The full camp experience: camel ride, Moroccan tea, traditional meal and a relaxation area in the desert.",
      ar: "تجربة المخيم الكاملة: جولة على ظهر الجمل، شاي مغربي، وجبة تقليدية وفضاء للاسترخاء في الصحراء.",
    },
    includes: [
      { fr: "Balade à dos de chameau", en: "Camel ride", ar: "جولة على ظهر الجمل" },
      { fr: "Thé marocain", en: "Moroccan tea", ar: "شاي مغربي" },
      { fr: "Repas traditionnel marocain", en: "Traditional Moroccan meal", ar: "وجبة مغربية تقليدية" },
      { fr: "Espace de détente dans le désert", en: "Relaxation area in the desert", ar: "فضاء للاسترخاء في الصحراء" },
    ],
  },
  {
    slug: "experience-desert-ultime",
    duration: 240,
    image: IMG.buggy,
    badge: "bestseller",
    activities: ["excursion-en-quad", "buggy-dans-le-desert", "promenade-a-dos-de-chameau", "experience-du-the-marocain", "gastronomie-marocaine"],
    title: { fr: "Expérience désert ultime", en: "Ultimate desert experience", ar: "التجربة الصحراوية الكاملة" },
    description: {
      fr: "Le grand jeu : quad, buggy, chameau, thé marocain et dîner traditionnel marocain dans le désert.",
      en: "The full package: quad, buggy, camel, Moroccan tea and a traditional Moroccan dinner in the desert.",
      ar: "التجربة الكاملة: دراجة رباعية، باغي، جمل، شاي مغربي وعشاء تقليدي في الصحراء.",
    },
    includes: [
      { fr: "Excursion en quad", en: "Quad excursion", ar: "رحلة بالدراجة الرباعية" },
      { fr: "Expérience en buggy", en: "Buggy experience", ar: "تجربة بالباغي" },
      { fr: "Balade à dos de chameau", en: "Camel ride", ar: "جولة على ظهر الجمل" },
      { fr: "Thé marocain", en: "Moroccan tea", ar: "شاي مغربي" },
      { fr: "Dîner marocain traditionnel", en: "Traditional Moroccan dinner", ar: "عشاء مغربي تقليدي" },
    ],
  },
  {
    slug: "experience-au-coucher-du-soleil",
    duration: 180,
    image: IMG.hero,
    badge: "special",
    activities: ["promenade-a-dos-de-chameau", "experience-au-coucher-du-soleil", "experience-du-the-marocain", "gastronomie-marocaine"],
    title: { fr: "Expérience au coucher du soleil", en: "Sunset experience", ar: "تجربة غروب الشمس" },
    description: {
      fr: "Balade à dos de chameau au coucher du soleil, photos dans le désert, thé marocain et dîner traditionnel aux lanternes.",
      en: "Camel ride at sunset, photos in the desert, Moroccan tea and a traditional lantern dinner.",
      ar: "جولة على ظهر الجمل عند الغروب، صور في الصحراء، شاي مغربي وعشاء تقليدي على ضوء الفوانيس.",
    },
    includes: [
      { fr: "Balade à dos de chameau au coucher du soleil", en: "Camel ride at sunset", ar: "جولة على ظهر الجمل عند الغروب" },
      { fr: "Photographies dans le désert", en: "Photos in the desert", ar: "صور في الصحراء" },
      { fr: "Thé marocain", en: "Moroccan tea", ar: "شاي مغربي" },
      { fr: "Dîner traditionnel", en: "Traditional dinner", ar: "عشاء تقليدي" },
    ],
  },
  {
    slug: "experience-privee-dans-le-desert",
    duration: 240,
    image: IMG.dinner,
    badge: "special",
    activities: [],
    title: { fr: "Expérience privée dans le désert", en: "Private desert experience", ar: "تجربة خاصة في الصحراء" },
    description: {
      fr: "Expérience privée pour les familles, les couples et les groupes. Activités personnalisées, organisation sur mesure et tarif personnalisé selon le nombre de participants.",
      en: "Private experience for families, couples and groups. Personalised activities, tailor-made organisation and pricing according to the number of participants.",
      ar: "تجربة خاصة للعائلات والأزواج والمجموعات. أنشطة مخصصة وتنظيم حسب الطلب وسعر يحدد وفق عدد المشاركين.",
    },
    includes: [
      { fr: "Expérience privée (famille, couple, groupe)", en: "Private experience (family, couple, group)", ar: "تجربة خاصة (عائلة، زوجان، مجموعة)" },
      { fr: "Activités personnalisées", en: "Personalised activities", ar: "أنشطة مخصصة" },
      { fr: "Organisation sur mesure", en: "Tailor-made organisation", ar: "تنظيم حسب الطلب" },
      { fr: "Tarif personnalisé selon les participants", en: "Personalised pricing per participant count", ar: "سعر مخصص حسب عدد المشاركين" },
    ],
  },
];

const FOOD_SEED: Array<{ slug: string; name: Tri; items: Array<{ name: Tri; description: Tri }> }> = [
  {
    slug: "petit-dejeuner-marocain",
    name: { fr: "Petit-déjeuner marocain", en: "Moroccan breakfast", ar: "فطور مغربي" },
    items: [
      {
        name: { fr: "Msemen au miel & huile d'argan", en: "Msemen with honey & argan oil", ar: "مسمن بالعسل وزيت الأركان" },
        description: { fr: "Feuilleté traditionnel servi chaud, miel pur et huile d'argan.", en: "Traditional layered flatbread served warm with pure honey and argan oil.", ar: "فطيرة تقليدية تقدم ساخنة مع العسل الصافي وزيت الأركان." },
      },
      {
        name: { fr: "Baghrir", en: "Baghrir (semolina pancakes)", ar: "بغرير" },
        description: { fr: "Crêpes mille trous à la semoule, beurre et miel.", en: "Thousand-hole semolina pancakes with butter and honey.", ar: "فطائر السميد بألف ثقب مع الزبدة والعسل." },
      },
      {
        name: { fr: "Omelette berbère", en: "Berber omelette", ar: "أومليت بربري" },
        description: { fr: "Œufs fermiers, tomates, oignons, cumin et coriandre.", en: "Farm eggs, tomatoes, onions, cumin and coriander.", ar: "بيض بلدي، طماطم، بصل، كمون وكزبرة." },
      },
      {
        name: { fr: "Jus d'orange frais", en: "Fresh orange juice", ar: "عصير البرتقال الطازج" },
        description: { fr: "Pressé minute au camp.", en: "Freshly squeezed at the camp.", ar: "يعصر طازجاً في المخيم." },
      },
    ],
  },
  {
    slug: "dejeuner-marocain",
    name: { fr: "Déjeuner marocain", en: "Moroccan lunch", ar: "غداء مغربي" },
    items: [
      {
        name: { fr: "Tajine de poulet aux olives", en: "Chicken tagine with olives", ar: "طاجين الدجاج بالزيتون" },
        description: { fr: "Poulet fermier, olives violettes, citron confit et épices douces.", en: "Farm chicken, purple olives, preserved lemon and mild spices.", ar: "دجاج بلدي، زيتون، ليمون مخلل وتوابل خفيفة." },
      },
      {
        name: { fr: "Tajine kefta aux œufs", en: "Kefta tagine with eggs", ar: "طاجين الكفتة بالبيض" },
        description: { fr: "Boulettes de bœuf, sauce tomate épicée et œufs pochés.", en: "Beef meatballs, spiced tomato sauce and poached eggs.", ar: "كرات اللحم بصلصة الطماطم المتبلة والبيض." },
      },
      {
        name: { fr: "Couscous aux légumes", en: "Vegetable couscous", ar: "كسكس بالخضروات" },
        description: { fr: "Semoule fine, sept légumes de saison et pois chiches.", en: "Fine semolina, seven seasonal vegetables and chickpeas.", ar: "سميد ناعم، سبع خضروات موسمية وحمص." },
      },
      {
        name: { fr: "Salades marocaines", en: "Moroccan salads", ar: "سلطات مغربية" },
        description: { fr: "Assortiment de salades cuites et crues, zaalouk et taktouka.", en: "Assortment of cooked and raw salads, zaalouk and taktouka.", ar: "تشكيلة سلطات مطبوخة ونيئة، زعلوك وتكتوكة." },
      },
    ],
  },
  {
    slug: "diner-marocain",
    name: { fr: "Dîner marocain", en: "Moroccan dinner", ar: "عشاء مغربي" },
    items: [
      {
        name: { fr: "Grillades du désert", en: "Desert grills", ar: "مشاوي الصحراء" },
        description: { fr: "Brochettes de poulet et de bœuf cuites au feu de bois.", en: "Chicken and beef skewers cooked over wood fire.", ar: "أسياخ دجاج ولحم تُطهى على الحطب." },
      },
      {
        name: { fr: "Tajine d'agneau aux pruneaux", en: "Lamb tagine with prunes", ar: "طاجين لحم الغنم بالبرقوق" },
        description: { fr: "Agneau fondant, pruneaux, amandes torréfiées et cannelle.", en: "Melted lamb, prunes, roasted almonds and cinnamon.", ar: "لحم غنم طري، برقوق، لوز محمص وقرفة." },
      },
      {
        name: { fr: "Pastilla au poulet", en: "Chicken pastilla", ar: "بسطيلة بالدجاج" },
        description: { fr: "Feuille de brick, poulet, amandes et sucre glace.", en: "Brick pastry, chicken, almonds and icing sugar.", ar: "ورق البسطيلة، دجاج، لوز وسكر ناعم." },
      },
      {
        name: { fr: "Harira", en: "Harira soup", ar: "حريرة" },
        description: { fr: "Soupe traditionnelle aux lentilles, pois chiches et tomates.", en: "Traditional soup with lentils, chickpeas and tomatoes.", ar: "شوربة تقليدية بالعدس والحمص والطماطم." },
      },
    ],
  },
  {
    slug: "the-marocain",
    name: { fr: "Thé marocain", en: "Moroccan tea", ar: "الشاي المغربي" },
    items: [
      {
        name: { fr: "Thé à la menthe", en: "Mint tea", ar: "شاي بالنعناع" },
        description: { fr: "Thé vert gunpowder, menthe fraîche du jardin, servi haut.", en: "Gunpowder green tea, fresh garden mint, poured high.", ar: "شاي أخضر، نعناع طازج، يُسكب من أعلى." },
      },
      {
        name: { fr: "Infusion de verveine", en: "Verbena infusion", ar: "منقوع اللويزة" },
        description: { fr: "Verveine parfumée, idéale en fin de journée.", en: "Fragrant verbena, perfect at the end of the day.", ar: "لويزة عطرية، مثالية في نهاية اليوم." },
      },
      {
        name: { fr: "Thé des sables (épices)", en: "Desert spiced tea", ar: "شاي الصحراء بالتوابل" },
        description: { fr: "Mélange maison : cannelle, gingembre, safran et absinthe.", en: "House blend: cinnamon, ginger, saffron and wormwood.", ar: "خلطة البيت: قرفة، زنجبيل، زعفران وشيبة." },
      },
    ],
  },
  {
    slug: "plats-traditionnels",
    name: { fr: "Plats traditionnels", en: "Traditional dishes", ar: "أطباق تقليدية" },
    items: [
      {
        name: { fr: "Méchoui", en: "Méchoui (roast lamb)", ar: "مشوي" },
        description: { fr: "Agneau rôti lentement, cumin et sel — sur commande pour les groupes.", en: "Slow roasted lamb with cumin and salt — on request for groups.", ar: "خروف مشوي ببطء مع الكمون والملح — للجماعات عند الطلب." },
      },
      {
        name: { fr: "Dattes & lait", en: "Dates & milk", ar: "تمر وحليب" },
        description: { fr: "Accueil traditionnel du désert.", en: "Traditional desert welcome.", ar: "الاستقبال التقليدي في الصحراء." },
      },
      {
        name: { fr: "Cornes de gazelle", en: "Gazelle horns pastries", ar: "كعب الغزال" },
        description: { fr: "Pâtisseries aux amandes et fleur d'oranger.", en: "Almond and orange blossom pastries.", ar: "حلوى باللوز وماء الزهر." },
      },
      {
        name: { fr: "Pain cuit au four de terre", en: "Clay-oven baked bread", ar: "خبز مطهو في فرن الطين" },
        description: { fr: "Pain maison cuit chaque matin au camp.", en: "Homemade bread baked every morning at the camp.", ar: "خبز بيتي يُخبز كل صباح في المخيم." },
      },
    ],
  },
];

const GALLERY_SEED: Array<{ title: Tri; category: string; url: string }> = [
  { title: { fr: "Dunes de pierre au lever du jour", en: "Stone dunes at sunrise", ar: "كثبان صخرية عند الشروق" }, category: "desert", url: IMG.hero },
  { title: { fr: "Caravane de chameaux", en: "Camel caravan", ar: "قافلة الجمال" }, category: "camel", url: IMG.camel },
  { title: { fr: "Quad sur les pistes", en: "Quad on the tracks", ar: "دراجة رباعية على المسالك" }, category: "adventure", url: IMG.quad },
  { title: { fr: "Buggy dans la poussière dorée", en: "Buggy in golden dust", ar: "باغي في الغبار الذهبي" }, category: "adventure", url: IMG.buggy },
  { title: { fr: "Rituel du thé marocain", en: "Moroccan tea ritual", ar: "طقس الشاي المغربي" }, category: "camp", url: IMG.tea },
  { title: { fr: "Dîner aux lanternes", en: "Lantern dinner", ar: "عشاء بالفوانيس" }, category: "camp", url: IMG.dinner },
  { title: { fr: "Coucher de soleil sur l'Atlas", en: "Sunset over the Atlas", ar: "غروب الشمس على الأطلس" }, category: "sunset", url: IMG.hero },
  { title: { fr: "Camp berbère au crépuscule", en: "Berber camp at dusk", ar: "مخيم بربري عند الغسق" }, category: "camp", url: IMG.dinner },
];

const HOME_SECTIONS: Array<{ sectionKey: string; title: Tri; text: Tri; image?: string }> = [
  {
    sectionKey: "about",
    title: { fr: "Bienvenue chez Agafay Hamdan Desert", en: "Welcome to Agafay Hamdan Desert", ar: "مرحبا بكم في أكافاي حمدان ديزرت" },
    text: {
      fr: "Au cœur du désert d'Agafay, à moins d'une heure de Marrakech, notre camp vous accueille pour une immersion marocaine : chameaux, quad, buggy, thé à la menthe et cuisine traditionnelle face à l'Atlas.",
      en: "In the heart of the Agafay desert, less than an hour from Marrakech, our camp welcomes you for a Moroccan immersion: camels, quad, buggy, mint tea and traditional cuisine facing the Atlas.",
      ar: "في قلب صحراء أكافاي، على بعد أقل من ساعة من مراكش، يستقبلكم مخيمنا لتجربة مغربية: جمال، دراجات رباعية، باغي، شاي بالنعناع وأطباق تقليدية أمام جبال الأطلس.",
    },
    image: IMG.hero,
  },
  {
    sectionKey: "why",
    title: { fr: "Pourquoi nous choisir ?", en: "Why choose us?", ar: "لماذا تختارنا؟" },
    text: {
      fr: "Sécurité, hospitalité et sur-mesure : nous organisons chaque sortie comme si c'était la nôtre.",
      en: "Safety, hospitality and tailor-made: we organise every trip as if it were our own.",
      ar: "السلامة والضيافة والتخصيص: ننظم كل رحلة وكأنها رحلتنا.",
    },
  },
  {
    sectionKey: "dining",
    title: { fr: "Expérience gastronomique marocaine", en: "Moroccan dining experience", ar: "تجربة الطبخ المغربي" },
    text: {
      fr: "Du petit-déjeuner au dîner aux lanternes, notre cuisine est préparée sur place avec des produits locaux.",
      en: "From breakfast to the lantern dinner, our cuisine is prepared on site with local produce.",
      ar: "من الفطور إلى عشاء الفوانيس، تُحضَّر أطباقنا في المكان بمنتجات محلية.",
    },
    image: IMG.tea,
  },
  {
    sectionKey: "gallery",
    title: { fr: "Galerie photos", en: "Photo gallery", ar: "معرض الصور" },
    text: { fr: "Le désert, le camp et nos expériences en images.", en: "The desert, the camp and our experiences in pictures.", ar: "الصحراء والمخيم وتجاربنا في صور." },
  },
  {
    sectionKey: "reviews",
    title: { fr: "Avis de nos clients", en: "What our guests say", ar: "آراء عملائنا" },
    text: { fr: "Seuls les avis validés par notre équipe sont affichés ici.", en: "Only reviews validated by our team are displayed here.", ar: "تُنشر هنا فقط الآراء التي صادقت عليها فريقنا." },
  },
  {
    sectionKey: "faq",
    title: { fr: "Questions fréquentes", en: "Frequently asked questions", ar: "الأسئلة الشائعة" },
    text: { fr: "Tout ce qu'il faut savoir avant de venir au désert.", en: "Everything you need to know before coming to the desert.", ar: "كل ما يجب معرفته قبل المجيء إلى الصحراء." },
  },
];

const FAQ_SEED: Array<{ q: Tri; a: Tri }> = [
  {
    q: { fr: "Où se trouve le désert d'Agafay ?", en: "Where is the Agafay desert?", ar: "أين تقع صحراء أكافاي؟" },
    a: { fr: "À environ 40 minutes de route de Marrakech, sur la route d'Amizmiz. Nous organisons le transfert sur demande.", en: "About 40 minutes by road from Marrakech, on the Amizmiz road. Transfers organised on request.", ar: "على بعد حوالي 40 دقيقة من مراكش، على طريق أمزميز. ننظم النقل عند الطلب." },
  },
  {
    q: { fr: "Quelle est la meilleure période pour venir ?", en: "When is the best time to visit?", ar: "ما هو أفضل وقت للزيارة؟" },
    a: { fr: "Le matin et la fin d'après-midi, surtout pour le coucher de soleil. D'octobre à mai, la journée est idéale.", en: "Morning and late afternoon, especially for sunset. From October to May, the whole day is ideal.", ar: "الصباح ووقت الغروب خصوصاً. من أكتوبر إلى ماي يكون اليوم مثالياً." },
  },
  {
    q: { fr: "Les activités sont-elles adaptées aux enfants ?", en: "Are the activities suitable for children?", ar: "هل الأنشطة مناسبة للأطفال؟" },
    a: { fr: "Oui pour la balade à dos de chameau et le thé marocain. Pour le quad et le buggy, l'âge minimum et l'accompagnement dépendent des conditions de l'activité — précisez-le dans votre demande.", en: "Yes for the camel ride and tea. For quad and buggy, minimum age and supervision depend on activity conditions — mention it in your request.", ar: "نعم لجولة الجمل والشاي. بالنسبة للدراجة الرباعية والباغي، يعتمد السن الأدنى والمرافقة على ظروف النشاط — يرجى ذكره في طلبكم." },
  },
  {
    q: { fr: "Comment réserver ?", en: "How do I book?", ar: "كيف أحجز؟" },
    a: { fr: "Via le formulaire de réservation du site ou directement sur WhatsApp. Votre demande reçoit une référence unique puis est confirmée par notre équipe.", en: "Through the booking form on the site or directly on WhatsApp. Your request gets a unique reference and is then confirmed by our team.", ar: "عبر استمارة الحجز في الموقع أو مباشرة عبر واتساب. يحصل طلبكم على رقم مرجعي ثم تؤكد عليه فريقنا." },
  },
  {
    q: { fr: "Peut-on organiser une expérience privée ?", en: "Can you organise a private experience?", ar: "هل يمكن تنظيم تجربة خاصة؟" },
    a: { fr: "Oui : familles, couples, groupes, anniversaires et séminaires. Le tarif est personnalisé selon le nombre de participants et le programme choisi.", en: "Yes: families, couples, groups, birthdays and seminars. Pricing is personalised according to the number of participants and the chosen programme.", ar: "نعم: عائلات، أزواج، مجموعات، أعياد ميلاء وندوات. يحدد السعر حسب عدد المشاركين والبرنامج المختار." },
  },
  {
    q: { fr: "Que faut-il prévoir ?", en: "What should I bring?", ar: "ماذا يجب أن أحضر؟" },
    a: { fr: "Chaussures fermées, crème solaire, lunettes de soleil et une veste pour le soir. Le désert est frais la nuit.", en: "Closed shoes, sunscreen, sunglasses and a jacket for the evening. The desert gets cool at night.", ar: "أحذية مغلقة، واقٍ من الشمس، نظارات وسترة للمساء. الصحراء باردة ليلاً." },
  },
];

async function main() {
  const existing = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
  if (existing.length > 0 && !process.argv.includes("--reset")) {
    console.log("ℹ️  Base déjà initialisée — seed ignoré. Utilisez `--reset` pour réinitialiser.");
    return;
  }

  console.log("🧹 Nettoyage des tables de contenu…");
  await db.delete(packageActivities);
  await db.delete(packages);
  await db.delete(activities);
  await db.delete(foodItems);
  await db.delete(foodCategories);
  await db.delete(galleryImages);
  await db.delete(homeSections);
  await db.delete(faqs);
  await db.delete(websiteSettings);
  await db.delete(adminUsers);

  console.log("👤 Création du compte administrateur…");
  const [admin] = await db
    .insert(adminUsers)
    .values({
      email: ADMIN_EMAIL,
      passwordHash: hashPassword(ADMIN_PASSWORD),
      name: ADMIN_NAME,
      role: "admin",
    })
    .returning({ id: adminUsers.id });
  console.log(`   → ${ADMIN_EMAIL} (mot de passe: ${process.env.ADMIN_PASSWORD ? "ADMIN_PASSWORD (env)" : "Agafay@2025"})`);

  console.log("⚙️  Paramètres du site…");
  await db.insert(websiteSettings).values({
    id: 1,
    siteName: "Agafay Hamdan Desert",
    tagline: "Désert d'Agafay — Marrakech, Maroc",
    whatsapp: "+212626227796",
    whatsappDisplay: "0626 22 77 96",
    email: ADMIN_EMAIL,
    location: "Désert d'Agafay, près de Marrakech, Maroc",
    mapEmbedUrl: null,
    logoUrl: null,
    heroImage: IMG.hero,
    aboutTitleFr: HOME_SECTIONS[0].title.fr,
    aboutTitleEn: HOME_SECTIONS[0].title.en,
    aboutTitleAr: HOME_SECTIONS[0].title.ar,
    aboutTextFr: HOME_SECTIONS[0].text.fr,
    aboutTextEn: HOME_SECTIONS[0].text.en,
    aboutTextAr: HOME_SECTIONS[0].text.ar,
  });

  console.log("🐪 Activités…");
  const activityIds: Record<string, number> = {};
  for (const [index, seed] of ACTIVITY_SEED.entries()) {
    const [row] = await db
      .insert(activities)
      .values({
        slug: seed.slug,
        titleFr: seed.title.fr,
        titleEn: seed.title.en,
        titleAr: seed.title.ar,
        descriptionFr: seed.description.fr,
        descriptionEn: seed.description.en,
        descriptionAr: seed.description.ar,
        highlights: seed.highlights.map((h) => ({ fr: h.fr, en: h.en, ar: h.ar })),
        price: null,
        duration: seed.duration,
        image: seed.image,
        images: [seed.image],
        icon: seed.icon,
        active: true,
        featured: index < 3,
        sortOrder: index,
      })
      .returning({ id: activities.id });
    activityIds[seed.slug] = row.id;
  }

  console.log("📦 Forfaits…");
  for (const [index, seed] of PACKAGE_SEED.entries()) {
    const [row] = await db
      .insert(packages)
      .values({
        slug: seed.slug,
        titleFr: seed.title.fr,
        titleEn: seed.title.en,
        titleAr: seed.title.ar,
        descriptionFr: seed.description.fr,
        descriptionEn: seed.description.en,
        descriptionAr: seed.description.ar,
        includes: seed.includes.map((inc) => ({ fr: inc.fr, en: inc.en, ar: inc.ar })),
        price: null,
        promoPrice: null,
        discount: null,
        duration: seed.duration,
        image: seed.image,
        images: [seed.image],
        badge: seed.badge,
        active: true,
        featured: index < 3,
        showOnHome: index < 4,
        sortOrder: index,
      })
      .returning({ id: packages.id });

    for (const [i, slug] of seed.activities.entries()) {
      const activityId = activityIds[slug];
      if (activityId) {
        await db.insert(packageActivities).values({ packageId: row.id, activityId, sortOrder: i });
      }
    }
  }
  await db
    .insert(homeSections)
    .values(
      HOME_SECTIONS.map((s, i) => ({
        sectionKey: s.sectionKey,
        titleFr: s.title.fr,
        titleEn: s.title.en,
        titleAr: s.title.ar,
        textFr: s.text.fr,
        textEn: s.text.en,
        textAr: s.text.ar,
        image: s.image ?? null,
        active: true,
        sortOrder: i,
      })),
    );

  console.log("🍽  Menu & catégories…");
  let foodOrder = 0;
  for (const [catIndex, cat] of FOOD_SEED.entries()) {
    const [category] = await db
      .insert(foodCategories)
      .values({
        slug: cat.slug,
        nameFr: cat.name.fr,
        nameEn: cat.name.en,
        nameAr: cat.name.ar,
        descriptionFr: "",
        descriptionEn: "",
        descriptionAr: "",
        active: true,
        sortOrder: catIndex,
      })
      .returning({ id: foodCategories.id });

    for (const item of cat.items) {
      await db.insert(foodItems).values({
        categoryId: category.id,
        nameFr: item.name.fr,
        nameEn: item.name.en,
        nameAr: item.name.ar,
        descriptionFr: item.description.fr,
        descriptionEn: item.description.en,
        descriptionAr: item.description.ar,
        price: null,
        image: cat.slug.includes("the") ? IMG.tea : IMG.dinner,
        active: true,
        sortOrder: foodOrder++,
      });
    }
  }

  console.log("🖼  Galerie…");
  await db.insert(galleryImages).values(
    GALLERY_SEED.map((g, i) => ({
      titleFr: g.title.fr,
      titleEn: g.title.en,
      titleAr: g.title.ar,
      descriptionFr: "",
      descriptionEn: "",
      descriptionAr: "",
      url: g.url,
      category: g.category,
      active: true,
      sortOrder: i,
    })),
  );

  console.log("❓ FAQ…");
  await db.insert(faqs).values(
    FAQ_SEED.map((f, i) => ({
      questionFr: f.q.fr,
      questionEn: f.q.en,
      questionAr: f.q.ar,
      answerFr: f.a.fr,
      answerEn: f.a.en,
      answerAr: f.a.ar,
      active: true,
      sortOrder: i,
    })),
  );

  console.log("✅ Seed terminé.");
  console.log(`   Admin: ${ADMIN_EMAIL}`);
  console.log(`   Mot de passe: ${process.env.ADMIN_PASSWORD ?? "Agafay@2025"}`);
  console.log("   Aucun prix, avis ou réservation fictif n'a été créé : à définir depuis /admin.");
  process.exit(0);
}



main().catch((error) => {
  console.error("❌ Erreur de seed:", error);
  process.exit(1);
});
