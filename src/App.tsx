import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Lang = "darija" | "fr";
type Pair = Record<Lang, string>;

type QuizAnswer = {
  id: string;
  label: Pair;
  tags: string[];
};

type QuizQuestion = {
  id: string;
  question: Pair;
  answers: QuizAnswer[];
};

type Product = {
  id: string;
  step: Pair;
  name: Pair;
  what: Pair;
  why: Pair;
  how: Pair;
  image: string;
};

type Testimonial = {
  id: string;
  name: string;
  city: Pair;
  comment: Pair;
  rating: number;
  image: string;
};

type Review = {
  id: string;
  name: string;
  comment: string;
  rating: number;
  image?: string;
  approved: boolean;
  createdAt: number;
};

type Content = {
  settings: {
    whatsappLink: string;
    bundlePrice: string;
    guarantee: Pair;
    scarcity: Pair;
    shipping: Pair;
    cod: Pair;
    reviewCta: Pair;
    logoImage: string;
    heroImage: string;
    backgroundImage: string;
  };
  hero: {
    headline: Pair;
    subtext: Pair;
    cta: Pair;
    secondaryCta: Pair;
  };
  storyBlocks: {
    title: Pair;
    body: Pair;
  }[];
  beforeAfter: {
    title: Pair;
    subtitle: Pair;
    beforeLabel: Pair;
    afterLabel: Pair;
    beforeImage: string;
    afterImage: string;
  };
  stats: {
    value: number;
    label: Pair;
  }[];
  testimonials: Testimonial[];
  trustBadges: Pair[];
  products: Product[];
  quiz: {
    intro: Pair;
    note: Pair;
    questions: QuizQuestion[];
  };
  diagnosis: {
    title: Pair;
    intro: Pair;
    revealCta: Pair;
    templates: {
      needsRepair: Pair;
      poresCause: Pair;
      textureCause: Pair;
      makeupCause: Pair;
      noSpf: Pair;
      randomMistake: Pair;
      overloadMistake: Pair;
      simpleSystem: Pair;
      empathy: Pair;
    };
  };
};

type QuizState = {
  index: number;
  answers: Record<string, string>;
  completed: boolean;
};

const LANG_STORAGE_KEY = "sabrein-lang";
const CONTENT_STORAGE_KEY = "sabrein-content";
const REVIEWS_STORAGE_KEY = "sabrein-reviews";
const QUIZ_STORAGE_KEY = "sabrein-quiz";
const WHATSAPP_LINK =
  "https://wa.me/212659532004?text=%D8%B3%D9%84%D8%A7%D9%85%D8%8C%20%D8%A8%D8%BA%D9%8A%D8%AA%20%D9%86%D8%B7%D9%84%D8%A8%20%D8%B1%D9%88%D8%AA%D9%8A%D9%86%20SABREIN%20%D8%AF%D8%A7%D8%A8%D8%A7%20%D9%88%D8%A7%D8%B4%20%D9%85%D8%B2%D8%A7%D9%84%20%D9%85%D8%AA%D9%88%D9%81%D8%B1%3F";

const defaultContent = (): Content => ({
  settings: {
    whatsappLink: WHATSAPP_LINK,
    bundlePrice: "499 MAD",
    guarantee: {
      darija: "21 يوم ضمان باش تحسي بالثقة والراحة فبشرتك",
      fr: "Garantie 21 jours pour sentir déjà plus de confort et de confiance",
    },
    scarcity: {
      darija: "هاد الدفعة محدودة باش نبقاو محافظين على الجودة وخدمة المتابعة",
      fr: "Cette série est limitée pour garder la qualité et le suivi au top",
    },
    shipping: {
      darija: "توصيل مجاني فالمغرب",
      fr: "Livraison gratuite au Maroc",
    },
    cod: {
      darija: "الدفع عند الاستلام متوفر",
      fr: "Paiement a la livraison disponible",
    },
    reviewCta: {
      darija: "ضيفي تجربتك",
      fr: "Ajoute ton avis",
    },
    logoImage:
      "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='512' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' rx='128' fill='%23f4efe6'/%3E%3Cpath d='M256 132c60 0 108 48 108 108s-48 108-108 108-108-48-108-108 48-108 108-108Z' fill='none' stroke='%236b8462' stroke-width='18'/%3E%3Cpath d='M214 270c22-34 47-58 74-74 8 34-2 68-28 102-18 24-39 41-62 52 8-31 11-56 16-80Z' fill='%236b8462'/%3E%3Cpath d='M277 182c-10 44-34 84-68 120' fill='none' stroke='%236b8462' stroke-width='10' stroke-linecap='round'/%3E%3Ctext x='256' y='376' text-anchor='middle' fill='%232f3a2b' font-family='Arial, sans-serif' font-size='58' font-weight='700' letter-spacing='8'%3ESABREIN%3C/text%3E%3C/svg%3E",
    heroImage:
      "https://source.unsplash.com/featured/1600x2000/?skincare,woman,portrait,beauty,natural-light",
    backgroundImage:
      "https://source.unsplash.com/featured/1600x1200/?skincare,spa,cream,minimal,beige",
  },
  hero: {
    headline: {
      darija: "بشرتك ماشي محتاجة منتجات أكثر. محتاجة تشخيص صحيح.",
      fr: "Ta peau n'a pas besoin de plus de produits. Elle a besoin d'un vrai diagnostic.",
    },
    subtext: {
      darija:
        "إلى بقاو آثار الحبوب، المسام باينين، وملمس البشرة خشن، SABREIN كيرجع ليك روتين بسيط وواضح كيعالج المشكل من الأصل.",
      fr:
        "Si les marques, les pores visibles et la texture irrégulière reviennent sans cesse, SABREIN remet ta routine sur un chemin simple et clair.",
    },
    cta: {
      darija: "ديري تشخيص بشرتك",
      fr: "Fais le diagnostic de ta peau",
    },
    secondaryCta: {
      darija: "شوفي كيفاش كيرجع الروتين يخدم",
      fr: "Voir comment la routine recommence a fonctionner",
    },
  },
  storyBlocks: [
    {
      title: {
        darija: "علاش بشرتك ما كتتحسنش؟",
        fr: "Pourquoi ta peau ne s'amelior e pas ?",
      },
      body: {
        darija:
          "حيت العناية العشوائية كتزيد تخلط بين حاجز البشرة، الدهون، والآثار القديمة. النتيجة كتكون تحسن صغير ومن بعد رجوع نفس المشكل.",
        fr:
          "Parce que les soins au hasard perturbent le film protecteur, le sébum et les marques anciennes. Le résultat ressemble a un petit mieux puis au retour du meme probleme.",
      },
    },
    {
      title: {
        darija: "الأخطاء الخفية اللي كاتفسد النتيجة",
        fr: "Les erreurs invisibles qui ruinent le resultat",
      },
      body: {
        darija:
          "غياب SPF، استعمال بزاف ديال الأحماض، والسيروم بلا توقيت واضح كيخلي البشرة كتقاوم بدل ما تترمم.",
        fr:
          "Absence de SPF, trop d'acides et serums sans rythme clair font resist er la peau au lieu de la reparer.",
      },
    },
    {
      title: {
        darija: "علاش المنتجات العشوائية كاتفشل",
        fr: "Pourquoi les produits al eatoires echouent",
      },
      body: {
        darija:
          "حيت كل منتوج كيحاول يعالج عرض بوحدو. ما كاينش تسلسل، ما كاينش حماية، وما كاينش استمرارية.",
        fr:
          "Chaque produit traite un symptome seul. Il manque la sequence, la protection et la constance.",
      },
    },
    {
      title: {
        darija: "علاش نظام بسيط كينجح أكثر",
        fr: "Pourquoi un systeme simple marche mieux",
      },
      body: {
        darija:
          "غسول لطيف، AHA serum فالتوقيت الصحيح، وSPF كل صباح. هاد الثلاثية كتخلي البشرة تفهم شنو خاصها وتبدا تستجيب.",
        fr:
          "Nettoyant doux, serum AHA au bon rythme et SPF chaque matin. Ce trio donne a la peau un signal clair pour recommencer a repondre.",
      },
    },
  ],
  beforeAfter: {
    title: {
      darija: "شوفي الفرق بين قبل وبعد النظام الصحيح",
      fr: "Regarde la difference entre avant et apres le bon systeme",
    },
    subtitle: {
      darija: "قبل = بشرة متعبة ومضطربة. بعد = توازن أوضح ومظهر أهدأ.",
      fr: "Avant = peau fatigu e et agit ee. Apres = plus d'equilibre et un rendu plus net.",
    },
    beforeLabel: { darija: "قبل", fr: "Avant" },
    afterLabel: { darija: "بعد", fr: "Apres" },
    beforeImage:
      "https://source.unsplash.com/featured/1200x1500/?acne,skin,woman,portrait,blemish",
    afterImage:
      "https://source.unsplash.com/featured/1200x1500/?glowing-skin,woman,portrait,beauty,natural",
  },
  stats: [
    {
      value: 82,
      label: {
        darija: "+82% من البنات كيعانيو من آثار الحبوب بسبب الروتين العشوائي",
        fr: "+82% des filles souffrent de marques a cause d'une routine aleatoire",
      },
    },
    {
      value: 78,
      label: {
        darija: "78% كيديرو أخطاء فاستعمال السيروم",
        fr: "78% font des erreurs dans l'utilisation du serum",
      },
    },
    {
      value: 91,
      label: {
        darija: "أغلب مشاكل الثبات كتزيد ملي كيختافي SPF من النهار",
        fr: "La plupart des problemes persistent quand le SPF manque le matin",
      },
    },
  ],
  testimonials: [
    {
      id: "t1",
      name: "Sara",
      city: { darija: "الدار البيضاء", fr: "Casablanca" },
      comment: {
        darija:
          "كنت كنبدل بزاف ديال المنتوجات، ودابا وليت كنشوف البشرة كتهدى وكتبان أنقى من قبل.",
        fr:
          "Je changeais trop de produits. Maintenant je vois ma peau plus calme et plus nette qu'avant.",
      },
      rating: 5,
      image: "https://source.unsplash.com/featured/700x700/?woman,portrait,skincare,soft-light",
    },
    {
      id: "t2",
      name: "Lamia",
      city: { darija: "الرباط", fr: "Rabat" },
      comment: {
        darija:
          "أكثر حاجة فرحاتني هي أن الفوندوتان ولى كيجلس مزيان وما كيتعلكش فالمسام.",
        fr:
          "Ce qui m'a le plus plu, c'est que le fond de teint tient mieux et ne se bloque plus dans les pores.",
      },
      rating: 5,
      image: "https://source.unsplash.com/featured/700x700/?beauty,portrait,woman,natural-skin",
    },
    {
      id: "t3",
      name: "Hiba",
      city: { darija: "طنجة", fr: "Tanger" },
      comment: {
        darija:
          "درجت الروتين خطوة بخطوة، وبديت كنحس بأن الآثار كتنقص والمسام بقاو أقل بروز.",
        fr:
          "J'ai suivi la routine pas a pas, et les marques ont commence a baisser avec des pores moins visibles.",
      },
      rating: 5,
      image: "https://source.unsplash.com/featured/700x700/?woman,closeup,skincare,portrait",
    },
  ],
  trustBadges: [
    { darija: "الدفع عند الاستلام", fr: "Paiement a la livraison" },
    { darija: "توصيل مجاني فالمغرب", fr: "Livraison gratuite au Maroc" },
    { darija: "21 يوم ضمان", fr: "Garantie 21 jours" },
  ],
  products: [
    {
      id: "cleanser",
      step: { darija: "الخطوة 1", fr: "Etape 1" },
      name: { darija: "غسول لطيف", fr: "Nettoyant doux" },
      what: {
        darija: "كيَنقّي البشرة بلطف ويهبّط الدهون الزايدة بلا ما يجرّدها.",
        fr: "Il nettoie la peau en douceur et reduit l'exces de sebum sans l'agresser.",
      },
      why: {
        darija: "بداية الروتين خاصها تكون هادئة باش الحاجز ديال البشرة يبقى متوازن.",
        fr: "La routine doit commencer calmement pour garder la barriere cutanee stable.",
      },
      how: {
        darija: "صباح وليل على بشرة مبللة، دلكي 30 ثانية ومن بعد شلليه.",
        fr: "Matin et soir sur peau humide, masse 30 secondes puis rince.",
      },
      image: "https://source.unsplash.com/featured/1200x1200/?cleanser,skincare,bottle,minimal",
    },
    {
      id: "aha",
      step: { darija: "الخطوة 2", fr: "Etape 2" },
      name: { darija: "AHA Serum", fr: "Serum AHA" },
      what: {
        darija: "كيعاون على تجديد الملمس وتخفيف آثار الحبوب تدريجياً.",
        fr: "Il aide a lisser la texture et a attenuer progressivement les marques d'acne.",
      },
      why: {
        darija: "إلى كانت البشرة كتجيب آثار وملمس خشن، خاصها تقشير ذكي ماشي هجومي.",
        fr: "Si la peau garde des marques et une texture rugueuse, il faut une exfoliation intelligente, pas agressive.",
      },
      how: {
        darija: "3 مرات فالأسبوع بالليل، وبلا خلط مع بزاف ديال النشطات.",
        fr: "3 soirs par semaine, sans le melanger avec trop d'actifs.",
      },
      image: "https://source.unsplash.com/featured/1200x1200/?serum,skincare,bottle,beige",
    },
    {
      id: "spf",
      step: { darija: "الخطوة 3", fr: "Etape 3" },
      name: { darija: "SPF50", fr: "SPF50" },
      what: {
        darija: "كيحمي البشرة من الرجوع ديال الآثار وكيثبت النتيجة.",
        fr: "Il protege la peau et stabilise les progres deja faits.",
      },
      why: {
        darija: "إلى ماكانش SPF، النتيجة كتولي هشة والآثار كتطوّل.",
        fr: "Sans SPF, le resultat reste fragile et les marques durent plus longtemps.",
      },
      how: {
        darija: "كل صباح، آخر خطوة قبل الخروج، وجدديه إلى خرجتي بزاف.",
        fr: "Chaque matin, derniere etape avant de sortir, puis reapplique si besoin.",
      },
      image: "https://source.unsplash.com/featured/1200x1200/?sunscreen,skincare,bottle,white",
    },
  ],
  quiz: {
    intro: {
      darija: "خذي دقيقة وحدة. غادي نعطيك تشخيص واضح، ماشي مجرد اقتراح منتجات.",
      fr: "Prends une minute. On va te donner un diagnostic clair, pas juste une liste de produits.",
    },
    note: {
      darija: "9 أسئلة قصيرة كتخلي SABREIN يفهم شنو كيتعب بشرتك بالضبط.",
      fr: "9 questions courtes pour que SABREIN comprenne exactement ce qui fatigue ta peau.",
    },
    questions: [
      {
        id: "concern",
        question: {
          darija: "شنو أكثر حاجة كاتقلقك فبشرتك دابا؟",
          fr: "Quel est le probleme qui te derange le plus en ce moment ?",
        },
        answers: [
          { id: "marks", label: { darija: "آثار الحبوب", fr: "Marques d'acne" }, tags: ["marks"] },
          { id: "pores", label: { darija: "المسام", fr: "Pores visibles" }, tags: ["pores"] },
          { id: "texture", label: { darija: "ملمس خشن", fr: "Texture rugueuse" }, tags: ["texture"] },
          { id: "makeup", label: { darija: "الفوندوتان كيتعلك", fr: "Le fond de teint accroche" }, tags: ["makeup"] },
        ],
      },
      {
        id: "skinType",
        question: {
          darija: "كيفاش كتوصفّي بشرتك؟",
          fr: "Comment decris-tu ta peau ?",
        },
        answers: [
          { id: "oily", label: { darija: "دهنية", fr: "Grasse" }, tags: ["oily"] },
          { id: "combo", label: { darija: "مختلطة", fr: "Mixte" }, tags: ["combo"] },
          { id: "sensitive", label: { darija: "حساسة", fr: "Sensible" }, tags: ["sensitive"] },
          { id: "unknown", label: { darija: "ماعارفاش", fr: "Je ne sais pas" }, tags: ["unknown"] },
        ],
      },
      {
        id: "routine",
        question: {
          darija: "شنو كيدير الروتين ديالك دابا؟",
          fr: "A quoi ressemble ta routine actuelle ?",
        },
        answers: [
          { id: "random", label: { darija: "كنبدل المنتجات بزاف", fr: "Je change trop de produits" }, tags: ["random"] },
          { id: "cleanserOnly", label: { darija: "عندي غير غسول", fr: "J'ai seulement un nettoyant" }, tags: ["cleanser"] },
          { id: "serums", label: { darija: "كنستعمل سيرومات عشوائيين", fr: "J'utilise des serums au hasard" }, tags: ["serums"] },
          { id: "none", label: { darija: "ماعنديش روتين ثابت", fr: "Je n'ai pas de routine fixe" }, tags: ["none"] },
        ],
      },
      {
        id: "spf",
        question: {
          darija: "واش SPF داخل فالصباح؟",
          fr: "Est-ce que le SPF est present le matin ?",
        },
        answers: [
          { id: "always", label: { darija: "ديما", fr: "Toujours" }, tags: ["spf"] },
          { id: "sometimes", label: { darija: "بعض المرات", fr: "Parfois" }, tags: ["spf-sometimes"] },
          { id: "rarely", label: { darija: "نادر", fr: "Rarement" }, tags: ["spf-rarely"] },
          { id: "never", label: { darija: "مطلقاً", fr: "Jamais" }, tags: ["spf-never"] },
        ],
      },
      {
        id: "serum",
        question: {
          darija: "السيروم كتستعمليه كيفاش؟",
          fr: "Comment utilises-tu les serums ?",
        },
        answers: [
          { id: "tooMuch", label: { darija: "كنستعمل بزاف فنهار واحد", fr: "J'en mets trop dans la meme journee" }, tags: ["overload"] },
          { id: "mixing", label: { darija: "كنخلط بزاف ديال الأحماض", fr: "Je melange trop d'acides" }, tags: ["mixing"] },
          { id: "controlled", label: { darija: "مرة ولا جوج فالسيمانة", fr: "1 ou 2 fois par semaine" }, tags: ["controlled"] },
          { id: "noneSerum", label: { darija: "ماكنستعملوش", fr: "Je n'en utilise pas" }, tags: ["none-serum"] },
        ],
      },
      {
        id: "exfoliation",
        question: {
          darija: "التقشير كيدار عندك شحال من مرة؟",
          fr: "A quelle frequence exfolies-tu ?",
        },
        answers: [
          { id: "daily", label: { darija: "كل نهار", fr: "Tous les jours" }, tags: ["daily"] },
          { id: "weekly", label: { darija: "مرة فالسيمانة", fr: "Une fois par semaine" }, tags: ["weekly"] },
          { id: "sometimes", label: { darija: "من حين لآخر", fr: "De temps en temps" }, tags: ["sometimes"] },
          { id: "never", label: { darija: "ماكنديروش", fr: "Jamais" }, tags: ["never"] },
        ],
      },
      {
        id: "makeup",
        question: {
          darija: "إلى درتي الميكاب، كيفاش كيبان؟",
          fr: "Quand tu mets du maquillage, comment il rend ?",
        },
        answers: [
          { id: "fails", label: { darija: "كيتهرس بسرعة", fr: "Il tient mal" }, tags: ["fails"] },
          { id: "pores", label: { darija: "كيجمع فالمسام", fr: "Il se loge dans les pores" }, tags: ["pores"] },
          { id: "patchy", label: { darija: "كيبان مقشر", fr: "Il marque les zones seches" }, tags: ["patchy"] },
          { id: "settle", label: { darija: "كيتعلك فالمناطق", fr: "Il accroche par endroits" }, tags: ["settle"] },
        ],
      },
      {
        id: "duration",
        question: {
          darija: "هاد المشكل شحال عندو؟",
          fr: "Depuis combien de temps le probleme est-il la ?",
        },
        answers: [
          { id: "recent", label: { darija: "أقل من 3 شهور", fr: "Moins de 3 mois" }, tags: ["recent"] },
          { id: "medium", label: { darija: "3 حتى 6 شهور", fr: "3 a 6 mois" }, tags: ["medium"] },
          { id: "long", label: { darija: "أكثر من عام", fr: "Plus d'un an" }, tags: ["long"] },
          { id: "chronic", label: { darija: "باقي من زمان", fr: "Depuis tres longtemps" }, tags: ["chronic"] },
        ],
      },
      {
        id: "commitment",
        question: {
          darija: "واش تقدري تلتازمي بروتين 3 خطوات فقط لمدة 21 يوم؟",
          fr: "Peux-tu suivre une routine de 3 etapes seulement pendant 21 jours ?",
        },
        answers: [
          { id: "ready", label: { darija: "نعم، بغيت البساطة", fr: "Oui, je veux la simplicite" }, tags: ["ready"] },
          { id: "clear", label: { darija: "نعم إلا كان واضح", fr: "Oui si c'est clair" }, tags: ["clear"] },
          { id: "maybe", label: { darija: "يمكن", fr: "Peut-etre" }, tags: ["maybe"] },
          { id: "hesitant", label: { darija: "مازال مترددة", fr: "Je suis encore hesitante" }, tags: ["hesitant"] },
        ],
      },
    ],
  },
  diagnosis: {
    title: {
      darija: "تشخيص SABREIN ديالك",
      fr: "Ton diagnostic SABREIN",
    },
    intro: {
      darija: "من الأجوبة ديالك باين أن بشرتك ما كتطلبش ضغط أكثر. هي كتطلب ترميم، تنظيم، وحماية يومية.",
      fr: "D'apres tes reponses, ta peau ne demande pas plus de pression. Elle demande de la reparation, de l'ordre et une protection quotidienne.",
    },
    revealCta: {
      darija: "شوفي SABREIN 3-Step Routine",
      fr: "Voir la SABREIN 3-Step Routine",
    },
    templates: {
      needsRepair: {
        darija: "بشرتك كتحتاج ترميم تدريجي، ماشي هجوم قوي.",
        fr: "Ta peau a besoin d'une reparation progressive, pas d'une attaque forte.",
      },
      poresCause: {
        darija: "المسام باينين غالباً بسبب تراكم الدهون وعدم التنظيم فالتنقية.",
        fr: "Les pores sont visibles surtout a cause d'un surplus de sebum et d'un nettoyage mal rythme.",
      },
      textureCause: {
        darija: "الملمس الخشن كيعني أن حاجز البشرة عيا وكيحتاج هدوء وثبات.",
        fr: "La texture rugueuse montre souvent une barriere fatiguee qui a besoin de calme et de constance.",
      },
      makeupCause: {
        darija: "الفوندوتان كيتعلك ملي سطح البشرة مازال غير متوازن وكيطلب تنعيم واضح.",
        fr: "Le fond de teint accroche quand la surface reste desequilibree et a besoin d'un lissage visible.",
      },
      noSpf: {
        darija: "عدم استعمال SPF خلا الآثار كتبقى مدة أطول وكيضعف أي تحسن. ",
        fr: "L'absence de SPF prolonge les marques et fragilise tout progres.",
      },
      randomMistake: {
        darija: "الروتين العشوائي كيدير تحسن سريع ومن بعد كيخلي البشرة ترجّع لنفس الدوخة.",
        fr: "Une routine aleatoire donne un mieux rapide puis ramene la peau au meme chaos.",
      },
      overloadMistake: {
        darija: "إلى كان السيروم بزاف، البشرة كتدخل فدفاع بدل ترميم.",
        fr: "Quand le serum est trop present, la peau passe en mode defense au lieu de reparer.",
      },
      simpleSystem: {
        darija: "غسول لطيف، AHA Serum، وSPF50. ثلاث خطوات فقط ولكن بتسلسل صحيح.",
        fr: "Nettoyant doux, serum AHA et SPF50. Trois etapes seulement, mais dans le bon ordre.",
      },
      empathy: {
        darija: "المهم ماشي تبدلي كلشي دفعة وحدة. المهم تبداي بفهم صحيح.",
        fr: "Le plus important n'est pas de tout changer d'un coup. C'est de commencer avec la bonne lecture.",
      },
    },
  },
});

const defaultReviews = (): Review[] => [];

const defaultQuizState = (): QuizState => ({
  index: 0,
  answers: {},
  completed: false,
});

function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function pick(pair: Pair, lang: Lang) {
  return pair[lang];
}

function SvgIcon({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} strokeWidth={1.8}>
      {children}
    </svg>
  );
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <SvgIcon className={className}>
      <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </SvgIcon>
  );
}

function ShieldIcon({ className = "" }: { className?: string }) {
  return (
    <SvgIcon className={className}>
      <path d="M12 3 20 6v6c0 5-3.5 8.8-8 11-4.5-2.2-8-6-8-11V6l8-3Z" strokeLinejoin="round" />
      <path d="M8.5 12.2 11 14.7 15.5 10" strokeLinecap="round" strokeLinejoin="round" />
    </SvgIcon>
  );
}

function TruckIcon({ className = "" }: { className?: string }) {
  return (
    <SvgIcon className={className}>
      <path d="M3.5 6.5h10.3v9H3.5z" strokeLinejoin="round" />
      <path d="M13.8 9h3l2 2.4v4.1h-5" strokeLinejoin="round" />
      <path d="M6.5 19a1.7 1.7 0 1 0 0-3.4A1.7 1.7 0 0 0 6.5 19Zm10 0a1.7 1.7 0 1 0 0-3.4A1.7 1.7 0 0 0 16.5 19Z" />
    </SvgIcon>
  );
}

function SparkIcon({ className = "" }: { className?: string }) {
  return (
    <SvgIcon className={className}>
      <path d="M12 2.8 13.7 8l5.2 1.7-5.2 1.7L12 16.6l-1.7-5.2L5.1 9.7 10.3 8 12 2.8Z" strokeLinejoin="round" />
    </SvgIcon>
  );
}

function StarIcon({ className = "" }: { className?: string }) {
  return (
    <SvgIcon className={className}>
      <path d="M12 3.2 14.9 9l6.4.9-4.6 4.4 1.1 6.3-5.8-3-5.8 3 1.1-6.3L3.6 9.9 10 9 12 3.2Z" strokeLinejoin="round" />
    </SvgIcon>
  );
}

function BrandMark({ image, className = "" }: { image: string; className?: string }) {
  if (image) {
    return <img src={image} alt="SABREIN logo" className={className} />;
  }
  return <div className={className} />;
}

function SectionTitle({ title, subtitle, lang }: { title: string; subtitle?: string; lang: Lang }) {
  const align = lang === "darija" ? "text-right" : "text-left";
  return (
    <div className={`space-y-3 ${align}`}>
      <h2 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">{title}</h2>
      {subtitle ? <p className="max-w-2xl text-sm leading-7 text-stone-600 sm:text-base">{subtitle}</p> : null}
    </div>
  );
}

function SectionShell({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </section>
  );
}

function WhatsAppButton({ href, label, className = "" }: { href: string; label: string; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#6d8366] px-5 py-3 text-sm font-medium text-white shadow-lg shadow-[#6d8366]/20 transition hover:bg-[#5d7456] active:scale-[0.98] ${className}`}
    >
      <span>{label}</span>
      <CheckIcon className="h-4 w-4" />
    </a>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[28px] border border-[#ded6c9] bg-white/85 p-5 shadow-[0_20px_40px_-30px_rgba(41,46,30,0.35)] backdrop-blur ${className}`}>{children}</div>;
}

function Rating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1 text-[#6d8366]">
      {Array.from({ length: 5 }).map((_, index) => (
        <StarIcon key={index} className={`h-4 w-4 ${index < rating ? "fill-current" : "opacity-25"}`} />
      ))}
    </div>
  );
}

function deepPatch<T>(state: T, patch: (draft: T) => void): T {
  const next = structuredClone(state);
  patch(next);
  return next;
}

function FilePicker({
  label,
  value,
  recommended,
  onChange,
}: {
  label: string;
  value: string;
  recommended: string;
  onChange: (next: string) => void;
}) {
  const ref = useRef<HTMLInputElement | null>(null);

  const handleFile = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3 rounded-3xl border border-[#e6ded1] bg-[#fbf8f3] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-stone-900">{label}</p>
          <p className="mt-1 text-xs leading-5 text-stone-500">{recommended}</p>
        </div>
        <button
          type="button"
          onClick={() => ref.current?.click()}
          className="rounded-full border border-[#cfd7c7] bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:border-[#9eb394]"
        >
          Change Image
        </button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#e0d8cb] bg-white">
        <img src={value} alt={label} className="h-48 w-full object-cover" />
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} />
    </div>
  );
}

function PairEditor({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: Pair;
  onChange: (lang: Lang, next: string) => void;
  multiline?: boolean;
}) {
  const Field = multiline ? "textarea" : "input";
  const common = "w-full rounded-2xl border border-[#ddd4c7] bg-white px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-[#87a07e] focus:ring-2 focus:ring-[#87a07e]/20";
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-stone-900">{label}</p>
      <div className="grid gap-3 md:grid-cols-2">
        <Field className={common} value={value.darija} rows={multiline ? 4 : undefined} placeholder="Darija" onChange={(e) => onChange("darija", e.target.value)} />
        <Field className={common} value={value.fr} rows={multiline ? 4 : undefined} placeholder="Français" onChange={(e) => onChange("fr", e.target.value)} />
      </div>
    </div>
  );
}

function buildDiagnosis(content: Content, answers: Record<string, string>, lang: Lang) {
  const question = (id: string) => content.quiz.questions.find((item) => item.id === id);
  const answer = (id: string) => answers[id] ?? "";
  const concern = answer("concern");
  const routine = answer("routine");
  const spf = answer("spf");
  const serum = answer("serum");
  const exfoliation = answer("exfoliation");
  const makeup = answer("makeup");
  const duration = answer("duration");
  const skinType = answer("skinType");
  const commitment = answer("commitment");

  const baseLine =
    concern === "marks"
      ? content.diagnosis.templates.needsRepair[lang]
      : concern === "pores"
        ? content.diagnosis.templates.poresCause[lang]
        : concern === "texture"
          ? content.diagnosis.templates.textureCause[lang]
          : content.diagnosis.templates.makeupCause[lang];

  const causeLines: string[] = [baseLine];

  if (spf === "never" || spf === "rarely") causeLines.push(content.diagnosis.templates.noSpf[lang]);
  if (routine === "random" || routine === "none") causeLines.push(content.diagnosis.templates.randomMistake[lang]);
  if (serum === "tooMuch" || serum === "mixing") causeLines.push(content.diagnosis.templates.overloadMistake[lang]);
  if (exfoliation === "daily") causeLines.push(content.diagnosis.templates.overloadMistake[lang]);
  if (makeup === "pores" || makeup === "fails" || makeup === "patchy") causeLines.push(content.diagnosis.templates.makeupCause[lang]);

  const metrics = [
    { label: lang === "darija" ? "قابلية الترّم يمشي تدريجياً" : "Capacite de progression", value: concern === "marks" ? 84 : concern === "texture" ? 79 : 72 },
    { label: lang === "darija" ? "السبب الحقيقي ديال المشكل" : "Cause dominante", value: spf === "never" ? 91 : routine === "random" ? 84 : 73 },
    { label: lang === "darija" ? "مؤشر نجاح روتين SABREIN" : "Potentiel de reussite SABREIN", value: commitment === "hesitant" ? 68 : commitment === "maybe" ? 78 : 88 },
  ];

  const summary =
    duration === "chronic"
      ? lang === "darija"
        ? "حيت المشكل بقى مدة طويلة، خاصك نظام هادئ وثابت ماشي منتوجات متفرقة."
        : "Comme le probleme dure depuis longtemps, il faut un systeme calme et constant, pas des produits disperses."
      : skinType === "sensitive"
        ? lang === "darija"
          ? "حيت البشرة حساسة، خاصنا نبداو بلمسة لطيفة ونخليوها تسترجع توازنها."
          : "Comme ta peau est sensible, il faut commencer avec douceur et lui laisser retrouver son equilibre."
        : content.diagnosis.templates.empathy[lang];

  return {
    title: question("concern")?.question[lang] ?? content.diagnosis.title[lang],
    intro: content.diagnosis.intro[lang],
    causeLines,
    metrics,
    summary,
    nextLine: content.diagnosis.templates.simpleSystem[lang],
  };
}

function App() {
  const [content, setContent] = useState<Content>(() => loadJson(CONTENT_STORAGE_KEY, defaultContent()));
  const [reviews, setReviews] = useState<Review[]>(() => loadJson(REVIEWS_STORAGE_KEY, defaultReviews()));
  const [quizState, setQuizState] = useState<QuizState>(() => loadJson(QUIZ_STORAGE_KEY, defaultQuizState()));
  const [lang, setLang] = useState<Lang>(() => loadJson(LANG_STORAGE_KEY, "darija" as Lang));
  const [view, setView] = useState<"store" | "admin">(() => (typeof window !== "undefined" && window.location.hash === "#admin" ? "admin" : "store"));
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [solutionVisible, setSolutionVisible] = useState(quizState.completed);
  const [diagnosisShown, setDiagnosisShown] = useState(quizState.completed);
  const [beforeReveal, setBeforeReveal] = useState(52);
  const brandClicks = useRef<number[]>([]);

  useEffect(() => {
    window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(content));
  }, [content]);

  useEffect(() => {
    window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(quizState));
  }, [quizState]);

  useEffect(() => {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  }, [lang]);

  useEffect(() => {
    const onHashChange = () => setView(window.location.hash === "#admin" ? "admin" : "store");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (quizState.completed) {
      setDiagnosisShown(true);
      setSolutionVisible(false);
    }
  }, [quizState.completed]);

  const whatsappHref = content.settings.whatsappLink || WHATSAPP_LINK;
  const diagnosis = useMemo(() => buildDiagnosis(content, quizState.answers, lang), [content, quizState.answers, lang]);
  const publicTestimonials = [...content.testimonials, ...reviews.filter((review) => review.approved).map((review) => ({
    id: review.id,
    name: review.name,
    city: { darija: "زبونة", fr: "Cliente" },
    comment: { darija: review.comment, fr: review.comment },
    rating: review.rating,
    image: review.image || content.testimonials[0].image,
  }))].slice(0, 6);
  const isRTL = lang === "darija";

  useEffect(() => {
    if (view === "store") window.scrollTo({ top: 0, behavior: "smooth" });
    if (view === "admin") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [view]);

  const triggerAdmin = () => {
    const now = Date.now();
    brandClicks.current = brandClicks.current.filter((time) => now - time < 1200);
    brandClicks.current.push(now);
    if (brandClicks.current.length >= 5) {
      window.location.hash = "#admin";
      setView("admin");
      brandClicks.current = [];
    }
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const updateContent = (mutator: (draft: Content) => void) => setContent((prev) => deepPatch(prev, mutator));
  const updateReviews = (mutator: (draft: Review[]) => void) => setReviews((prev) => deepPatch(prev, mutator));

  const handleQuizComplete = (answers: Record<string, string>) => {
    setQuizState({ index: content.quiz.questions.length - 1, answers, completed: true });
    setDiagnosisShown(true);
    setSolutionVisible(false);
    window.setTimeout(() => scrollTo("diagnosis"), 220);
  };

  if (view === "admin") {
    return (
      <AdminPanel
        lang={lang}
        setLang={setLang}
        content={content}
        reviews={reviews}
        onBack={() => {
          window.location.hash = "";
          setView("store");
        }}
        onPatchContent={updateContent}
        onPatchReviews={updateReviews}
      />
    );
  }

  return (
    <div className={`min-h-screen bg-[#f6f0e7] text-stone-900 ${isRTL ? "text-right" : "text-left"}`}>
      <header className="sticky top-0 z-40 border-b border-[#e5ddd0] bg-[#f7f2ea]/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <button onClick={triggerAdmin} className="flex items-center gap-3 text-left">
            <BrandMark image={content.settings.logoImage} className="h-10 w-10 rounded-2xl object-cover ring-1 ring-[#d9d0c1]" />
            <div>
              <p className="text-sm font-medium tracking-[0.34em] text-[#6d8366]">SABREIN</p>
              <p className="text-[11px] tracking-[0.25em] text-stone-500">MOROCCAN SKINCARE DIAGNOSIS</p>
            </div>
          </button>

          <div className="flex items-center gap-2 rounded-full border border-[#ddd4c7] bg-white px-2 py-1 text-xs font-medium text-stone-600 shadow-sm">
            <button
              className={`rounded-full px-3 py-1 transition ${lang === "darija" ? "bg-[#6d8366] text-white" : "text-stone-500"}`}
              onClick={() => setLang("darija")}
            >
              Darija
            </button>
            <button
              className={`rounded-full px-3 py-1 transition ${lang === "fr" ? "bg-[#6d8366] text-white" : "text-stone-500"}`}
              onClick={() => setLang("fr")}
            >
              FR
            </button>
          </div>
        </div>
      </header>

      <main>
        <HeroSection
          lang={lang}
          content={content}
          brandClick={triggerAdmin}
          onPrimary={() => scrollTo("quiz")}
          onSecondary={() => scrollTo("solution")}
          whatsappHref={whatsappHref}
        />

        <SectionShell>
          <div className="grid gap-4">
            {content.storyBlocks.map((block, index) => (
              <motion.article
                key={block.title.darija}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
                className="rounded-[28px] border border-[#e2d8c9] bg-white/70 p-5 backdrop-blur"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef3ea] text-sm font-semibold text-[#6d8366]">0{index + 1}</span>
                  <h2 className="text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl">{pick(block.title, lang)}</h2>
                </div>
                <p className="max-w-3xl text-sm leading-7 text-stone-600 sm:text-base">{pick(block.body, lang)}</p>
              </motion.article>
            ))}
          </div>
        </SectionShell>

        <SectionShell>
          <SectionTitle title={pick(content.beforeAfter.title, lang)} subtitle={pick(content.beforeAfter.subtitle, lang)} lang={lang} />
          <div className="mt-8 overflow-hidden rounded-[34px] border border-[#ded6c8] bg-white/80 p-4 shadow-[0_25px_60px_-35px_rgba(48,60,33,0.4)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-[#e8e1d6] sm:aspect-[16/10]">
              <img src={content.beforeAfter.afterImage} alt={pick(content.beforeAfter.afterLabel, lang)} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-black/10 to-transparent" />
              <div
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${beforeReveal}%` }}
              >
                <img src={content.beforeAfter.beforeImage} alt={pick(content.beforeAfter.beforeLabel, lang)} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-black/10" />
              </div>
              <div className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-stone-800 backdrop-blur">{pick(content.beforeAfter.beforeLabel, lang)}</div>
              <div className="absolute right-4 top-4 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-stone-800 backdrop-blur">{pick(content.beforeAfter.afterLabel, lang)}</div>
              <div className="absolute inset-x-4 bottom-4 rounded-[24px] bg-white/88 p-4 backdrop-blur">
                <input
                  aria-label="before after slider"
                  type="range"
                  min={18}
                  max={82}
                  value={beforeReveal}
                  onChange={(event) => setBeforeReveal(Number(event.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#d8e0d4] accent-[#6d8366]"
                />
              </div>
            </div>
          </div>
        </SectionShell>

        <SectionShell>
          <SectionTitle
            title={lang === "darija" ? "شحال من بنت كتسنا الحل من منتوجات عشوائية؟" : "Combien de filles attendent une solution avec des produits au hasard ?"}
            subtitle={lang === "darija" ? "هاد الأرقام كتشرح علاش النظام الواضح كيوصل أسرع من التجريب." : "Ces chiffres montrent pourquoi un systeme clair avance plus vite que l'essai permanent."}
            lang={lang}
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {content.stats.map((stat, index) => (
              <motion.div
                key={stat.label.darija}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
                className="rounded-[28px] border border-[#ded6c8] bg-white/82 p-5 shadow-[0_16px_40px_-28px_rgba(48,60,33,0.28)]"
              >
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-3xl font-semibold tracking-tight text-[#6d8366]">+{stat.value}%</p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-[0.22em] text-stone-500">
                      {lang === "darija" ? "إشارة مهمة" : "Signal important"}
                    </p>
                  </div>
                  <SparkIcon className="h-6 w-6 text-[#6d8366]" />
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#ece4d8]">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${stat.value}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-[#7b9273] to-[#b9c8b0]"
                  />
                </div>
                <p className="mt-4 text-sm leading-7 text-stone-600">{pick(stat.label, lang)}</p>
              </motion.div>
            ))}
          </div>
        </SectionShell>

        <SectionShell>
          <SectionTitle title={lang === "darija" ? "تجارب بنات كيشوفو فرق واضح" : "Des retours de femmes qui voient une vraie difference"} subtitle={lang === "darija" ? "هاد التجارب كتركز على الإحساس، الثقة، وثبات النتيجة." : "Ces retours parlent de confort, de confiance et de stabilite."} lang={lang} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publicTestimonials.map((testimonial, index) => (
              <motion.article
                key={`${testimonial.id}-${index}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.55, delay: index * 0.07 }}
                className="overflow-hidden rounded-[28px] border border-[#ded6c8] bg-white/82 shadow-[0_18px_42px_-30px_rgba(48,60,33,0.35)]"
              >
                <img src={testimonial.image} alt={testimonial.name} className="h-52 w-full object-cover" />
                <div className="space-y-3 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-stone-900">{testimonial.name}</p>
                      <p className="text-xs text-stone-500">{pick(testimonial.city, lang)}</p>
                    </div>
                    <Rating rating={testimonial.rating} />
                  </div>
                  <p className="text-sm leading-7 text-stone-600">{pick(testimonial.comment, lang)}</p>
                </div>
              </motion.article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {content.trustBadges.map((badge) => (
              <div key={badge.darija} className="rounded-full border border-[#d9d1c2] bg-white px-4 py-2 text-xs font-medium text-stone-600">
                {pick(badge, lang)}
              </div>
            ))}
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <WhatsAppButton href={whatsappHref} label={pick(content.settings.reviewCta, lang)} className="w-full sm:w-auto" />
            <button onClick={() => setReviewModalOpen(true)} className="rounded-full border border-[#ccd4c6] bg-white px-5 py-3 text-sm font-medium text-stone-800 transition hover:border-[#9eb394]">
              {pick(content.settings.reviewCta, lang)}
            </button>
          </div>
        </SectionShell>

        <SectionShell>
          <div className="grid gap-4 rounded-[34px] border border-[#ddd4c5] bg-[#fbf7f0] p-5 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <ShieldIcon className="mt-1 h-5 w-5 text-[#6d8366]" />
              <p className="text-sm leading-7 text-stone-700">{pick(content.settings.guarantee, lang)}</p>
            </div>
            <div className="flex items-start gap-3">
              <TruckIcon className="mt-1 h-5 w-5 text-[#6d8366]" />
              <p className="text-sm leading-7 text-stone-700">{pick(content.settings.shipping, lang)}</p>
            </div>
            <div className="flex items-start gap-3">
              <SparkIcon className="mt-1 h-5 w-5 text-[#6d8366]" />
              <p className="text-sm leading-7 text-stone-700">{pick(content.settings.cod, lang)}</p>
            </div>
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-stone-500">{pick(content.settings.scarcity, lang)}</p>
        </SectionShell>

        <SectionShell id="quiz">
          <SectionTitle title={pick(content.quiz.intro, lang)} subtitle={pick(content.quiz.note, lang)} lang={lang} />
          <div className="mt-8">
            <QuizFlow
              lang={lang}
              content={content}
              state={quizState}
              setState={setQuizState}
              onComplete={handleQuizComplete}
            />
          </div>
        </SectionShell>

        {diagnosisShown ? (
          <SectionShell id="diagnosis">
            <div
              className="relative overflow-hidden rounded-[34px] border border-[#ddd4c6] bg-[#fffdf9]"
              style={{
                backgroundImage: `linear-gradient(to bottom, rgba(246,240,231,0.94), rgba(246,240,231,0.98)), url(${content.settings.backgroundImage})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="grid gap-8 px-5 py-7 sm:p-8 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#6d8366]">SABREIN diagnosis</p>
                    <h2 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">{diagnosis.title}</h2>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-600 sm:text-base">{diagnosis.intro}</p>
                  </div>
                  <div className="space-y-3">
                    {diagnosis.causeLines.map((line, index) => (
                      <motion.div
                        key={line}
                        initial={{ opacity: 0, x: isRTL ? 18 : -18 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.06 }}
                        className="flex items-start gap-3 rounded-3xl border border-[#e2d8c7] bg-white/85 p-4"
                      >
                        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eef3ea] text-[#6d8366]">
                          <CheckIcon className="h-4 w-4" />
                        </div>
                        <p className="text-sm leading-7 text-stone-700">{line}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <Card>
                    <div className="space-y-4">
                      {diagnosis.metrics.map((metric) => (
                        <div key={metric.label} className="space-y-2">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="font-medium text-stone-700">{metric.label}</span>
                            <span className="font-semibold text-[#6d8366]">{metric.value}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#e9e0d3]">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${metric.value}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 1, ease: "easeOut" }}
                              className="h-2 rounded-full bg-gradient-to-r from-[#809776] to-[#c1cfb7]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card>
                    <div className="space-y-4">
                      <p className="text-sm leading-7 text-stone-600">{diagnosis.summary}</p>
                      <p className="text-sm font-medium leading-7 text-stone-800">{diagnosis.nextLine}</p>
                      <div className="flex flex-col gap-3">
                        <button
                          onClick={() => {
                            setSolutionVisible(true);
                            scrollTo("solution");
                          }}
                          className="w-full rounded-full bg-[#6d8366] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#5d7456]"
                        >
                          {pick(content.diagnosis.revealCta, lang)}
                        </button>
                        <WhatsAppButton href={whatsappHref} label={lang === "darija" ? "طلبي الروتين عبر WhatsApp" : "Commander via WhatsApp"} className="w-full" />
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </SectionShell>
        ) : null}

        <SectionShell id="solution">
          <SectionTitle
            title={lang === "darija" ? "SABREIN 3-Step Routine" : "SABREIN 3-Step Routine"}
            subtitle={lang === "darija" ? "روتين قصير، واضح، وكيحترم بشرتك بدل ما يرهقها." : "A short, clear routine that respects your skin instead of overwhelming it."}
            lang={lang}
          />
          {solutionVisible ? (
            <>
              <div className="mt-8 space-y-4">
                {content.products.map((product, index) => (
                  <motion.article
                    key={product.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.55, delay: index * 0.07 }}
                    className="overflow-hidden rounded-[30px] border border-[#ded6c9] bg-white/88 shadow-[0_22px_50px_-34px_rgba(48,60,33,0.35)]"
                  >
                    <img src={product.image} alt={pick(product.name, lang)} className="h-56 w-full object-cover" />
                    <div className="space-y-4 p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-4">
                        <span className="rounded-full bg-[#eef3ea] px-3 py-1 text-xs font-semibold text-[#6d8366]">{pick(product.step, lang)}</span>
                        <p className="text-xs font-medium uppercase tracking-[0.22em] text-stone-500">{index + 1}/3</p>
                      </div>
                      <h3 className="text-2xl font-semibold tracking-tight text-stone-900">{pick(product.name, lang)}</h3>
                      <div className="grid gap-3 text-sm leading-7 text-stone-600 sm:grid-cols-3">
                        <div>
                          <p className="mb-1 font-semibold text-stone-800">{lang === "darija" ? "شنو كيدير" : "Ce que ca fait"}</p>
                          <p>{pick(product.what, lang)}</p>
                        </div>
                        <div>
                          <p className="mb-1 font-semibold text-stone-800">{lang === "darija" ? "علاش مهم" : "Pourquoi c'est important"}</p>
                          <p>{pick(product.why, lang)}</p>
                        </div>
                        <div>
                          <p className="mb-1 font-semibold text-stone-800">{lang === "darija" ? "كيفاش تستعمليه" : "Comment l'utiliser"}</p>
                          <p>{pick(product.how, lang)}</p>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>

              <div className="mt-6 overflow-hidden rounded-[30px] border border-[#d9d0c2] bg-[#f6f1e8] p-5">
                <div className="grid gap-5 sm:grid-cols-[1.1fr_0.9fr] sm:items-center">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#6d8366]">Bundle offer</p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">{content.settings.bundlePrice}</h3>
                    <p className="mt-2 text-sm leading-7 text-stone-600">{pick(content.settings.shipping, lang)} · {pick(content.settings.cod, lang)}</p>
                  </div>
                  <WhatsAppButton href={whatsappHref} label={lang === "darija" ? "طلبي الروتين دابا" : "Commander maintenant"} className="w-full sm:w-auto sm:justify-self-end" />
                </div>
              </div>
            </>
          ) : (
            <Card className="mt-8">
              <div className="space-y-4">
                <p className="text-sm leading-7 text-stone-600">
                  {lang === "darija"
                    ? "الروتين غادي يبان هنا من بعد ما تكمل التشخيص. الهدف هو ما نوريهش بكري باش يبقى الإقناع مبني على الفهم، ماشي على العرض المباشر."
                    : "La routine apparaitra ici apres le diagnostic. Le but est de ne pas la montrer trop vite pour garder une persuasion basee sur la comprehension, pas sur l'offre directe."}
                </p>
                <button
                  onClick={() => {
                    setSolutionVisible(true);
                    scrollTo("solution");
                  }}
                  className="rounded-full bg-[#6d8366] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#5d7456]"
                >
                  {pick(content.diagnosis.revealCta, lang)}
                </button>
              </div>
            </Card>
          )}
        </SectionShell>

        <SectionShell>
          <SectionTitle title={lang === "darija" ? "زيدي تجربتك باش نعرفو شنو خاص يتحسن" : "Ajoute ton experience pour aider a mieux comprendre"} subtitle={lang === "darija" ? "التجارب كتتراجع فقط من طرف الإدارة باش نبقاو محافظين على الجودة." : "Les avis sont valides seulement apres moderation admin pour garder la qualite."} lang={lang} />
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => setReviewModalOpen(true)} className="rounded-full bg-[#6d8366] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#5d7456]">
              {pick(content.settings.reviewCta, lang)}
            </button>
            <WhatsAppButton href={whatsappHref} label={lang === "darija" ? "مستعدة نسولك على الروتين" : "Parler de la routine sur WhatsApp"} className="w-full sm:w-auto" />
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.filter((review) => review.approved).map((review) => (
              <Card key={review.id}>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <img src={review.image || content.testimonials[0].image} alt={review.name} className="h-14 w-14 rounded-2xl object-cover" />
                    <div>
                      <p className="font-medium text-stone-900">{review.name}</p>
                      <Rating rating={review.rating} />
                    </div>
                  </div>
                  <p className="text-sm leading-7 text-stone-600">{review.comment}</p>
                </div>
              </Card>
            ))}
            {!reviews.some((review) => review.approved) ? (
              <div className="rounded-[28px] border border-dashed border-[#d6ccbd] bg-white/60 p-5 text-sm leading-7 text-stone-500">
                {lang === "darija" ? "مزال ما كاين حتى رأي موافق عليه. كوني أول وحدة كتضيفي تجربتها." : "Aucun avis approuve pour le moment. Sois la premiere a laisser ton experience."}
              </div>
            ) : null}
          </div>
        </SectionShell>

        <footer className="border-t border-[#ded6c8] bg-[#f3ede4]">
          <SectionShell className="py-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium tracking-[0.3em] text-[#6d8366]">SABREIN</p>
                <p className="max-w-xl text-sm leading-7 text-stone-600">
                  {lang === "darija"
                    ? "روتين بسيط، تشخيص واضح، وواحد الطريق اللي كيوصل من الإحساس بالمشكل حتى للثقة فالمرآة."
                    : "Une routine simple, un diagnostic clair et un parcours qui va du probleme ressenti a la confiance devant le miroir."}
                </p>
              </div>
              <WhatsAppButton href={whatsappHref} label={lang === "darija" ? "طلبي عبر WhatsApp" : "Commander via WhatsApp"} />
            </div>
          </SectionShell>
        </footer>
      </main>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-[#13231a] px-4 py-3 text-sm font-medium text-white shadow-2xl shadow-black/20 transition hover:bg-[#0f1d15] active:scale-[0.98]"
      >
        <span>WhatsApp</span>
        <ShieldIcon className="h-4 w-4 text-[#c9dfc0]" />
      </a>

      <AnimatePresence>
        {reviewModalOpen ? (
          <ReviewModal
            lang={lang}
            onClose={() => setReviewModalOpen(false)}
            onSubmit={(review) => {
              updateReviews((draft) => {
                draft.unshift(review);
              });
              setReviewModalOpen(false);
            }}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function HeroSection({
  lang,
  content,
  brandClick,
  onPrimary,
  onSecondary,
  whatsappHref,
}: {
  lang: Lang;
  content: Content;
  brandClick: () => void;
  onPrimary: () => void;
  onSecondary: () => void;
  whatsappHref: string;
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid min-h-[92svh] max-w-6xl gap-8 px-4 py-5 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-10">
        <div className="order-2 space-y-6 lg:order-1">
          <button onClick={brandClick} className="inline-flex items-center gap-3 text-left">
            <BrandMark image={content.settings.logoImage} className="h-12 w-12 rounded-2xl object-cover ring-1 ring-[#d9d0c1]" />
            <div>
              <p className="text-sm font-medium tracking-[0.34em] text-[#6d8366]">SABREIN</p>
              <p className="text-[11px] tracking-[0.24em] text-stone-500">MOROCCAN SKINCARE DIAGNOSIS</p>
            </div>
          </button>

          <div className="space-y-4">
            <h1 className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">{pick(content.hero.headline, lang)}</h1>
            <p className="max-w-xl text-sm leading-7 text-stone-600 sm:text-base">{pick(content.hero.subtext, lang)}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button onClick={onPrimary} className="rounded-full bg-[#6d8366] px-6 py-3.5 text-sm font-medium text-white shadow-lg shadow-[#6d8366]/20 transition hover:bg-[#5d7456]">
              {pick(content.hero.cta, lang)}
            </button>
            <button onClick={onSecondary} className="rounded-full border border-[#d8d0c2] bg-white/80 px-6 py-3.5 text-sm font-medium text-stone-800 transition hover:border-[#b9c6b1]">
              {pick(content.hero.secondaryCta, lang)}
            </button>
            <WhatsAppButton href={whatsappHref} label={lang === "darija" ? "تواصلي عبر WhatsApp" : "WhatsApp maintenant"} />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="order-1 lg:order-2"
        >
          <div className="relative overflow-hidden rounded-[36px] border border-[#dfd6c8] shadow-[0_30px_90px_-35px_rgba(40,52,31,0.45)]">
            <img src={content.settings.heroImage} alt="SABREIN hero" className="h-[62svh] min-h-[520px] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#201d18]/60 via-[#201d18]/14 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <div className="max-w-md space-y-3 rounded-[28px] bg-white/80 p-5 backdrop-blur-md">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6d8366]">Premium skincare journey</p>
                <p className="text-sm leading-7 text-stone-700">
                  {lang === "darija"
                    ? "كل خطوة كتشرح علاش البشرة كتتعب، وشنو خاصها باش تبدا تسترجع التوازن ديالها."
                    : "Chaque etape explique pourquoi la peau fatigue et ce qu'il faut pour l'aider a retrouver son equilibre."}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function QuizFlow({
  lang,
  content,
  state,
  setState,
  onComplete,
}: {
  lang: Lang;
  content: Content;
  state: QuizState;
  setState: React.Dispatch<React.SetStateAction<QuizState>>;
  onComplete: (answers: Record<string, string>) => void;
}) {
  const [transitionKey, setTransitionKey] = useState(0);
  const current = content.quiz.questions[state.completed ? content.quiz.questions.length - 1 : state.index];
  const progress = ((state.completed ? content.quiz.questions.length : state.index + 1) / content.quiz.questions.length) * 100;

  const selectAnswer = (answer: QuizAnswer) => {
    const nextAnswers = { ...state.answers, [current.id]: answer.id };
    setState((prev) => ({ ...prev, answers: nextAnswers }));
    setTransitionKey((value) => value + 1);

    window.setTimeout(() => {
      if (state.index >= content.quiz.questions.length - 1) {
        setState((prev) => ({ ...prev, completed: true, answers: nextAnswers, index: content.quiz.questions.length - 1 }));
        onComplete(nextAnswers);
      } else {
        setState((prev) => ({ ...prev, index: prev.index + 1, answers: nextAnswers }));
      }
    }, 260);
  };

  if (state.completed) {
    return (
      <Card>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef3ea] text-[#6d8366]">
              <CheckIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-stone-900">{lang === "darija" ? "تم حفظ الأجوبة" : "Reponses sauvegardees"}</p>
              <p className="text-xs text-stone-500">{lang === "darija" ? "دابا غادي نبنيو التشخيص على حسبهم" : "On construit maintenant le diagnostic a partir de tes reponses"}</p>
            </div>
          </div>
          <div className="h-2 rounded-full bg-[#e9e0d3]">
            <motion.div className="h-2 rounded-full bg-[#6d8366]" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 0.7 }} />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.24em] text-stone-500">
            <span>{lang === "darija" ? "تشخيص البشرة" : "Diagnostic peau"}</span>
            <span>{state.index + 1}/{content.quiz.questions.length}</span>
          </div>
          <div className="h-2 rounded-full bg-[#e9e0d3]">
            <motion.div className="h-2 rounded-full bg-gradient-to-r from-[#7c9374] to-[#c1cfb7]" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.35 }} />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${state.index}-${transitionKey}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24 }}
            className="space-y-4"
          >
            <h3 className="text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl">{pick(current.question, lang)}</h3>
            <div className="grid gap-3">
              {current.answers.map((answer) => (
                <button
                  key={answer.id}
                  onClick={() => selectAnswer(answer)}
                  className={`rounded-3xl border px-4 py-4 text-sm font-medium transition active:scale-[0.99] ${
                    state.answers[current.id] === answer.id
                      ? "border-[#6d8366] bg-[#eef3ea] text-stone-900"
                      : "border-[#ddd4c7] bg-white text-stone-700 hover:border-[#b8c6b0]"
                  }`}
                >
                  {pick(answer.label, lang)}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Card>
  );
}

function ReviewModal({
  lang,
  onClose,
  onSubmit,
}: {
  lang: Lang;
  onClose: () => void;
  onSubmit: (review: Review) => void;
}) {
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [image, setImage] = useState<string | undefined>();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 p-4 sm:items-center"
      onMouseDown={onClose}
    >
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-lg rounded-[32px] border border-[#ddd4c7] bg-[#fcfaf6] p-5 shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-2xl font-semibold tracking-tight text-stone-900">{lang === "darija" ? "ضيفي تجربتك" : "Ajouter ton avis"}</h3>
            <p className="mt-2 text-sm leading-7 text-stone-600">
              {lang === "darija"
                ? "التجربة كتدخل للمراجعة أولاً، ومن بعد كاتبانو فالصفحة."
                : "L'avis passe d'abord en moderation avant d'apparaître sur la page."}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full border border-[#dcd3c3] bg-white px-3 py-2 text-sm text-stone-600">
            Close
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={lang === "darija" ? "الاسم" : "Nom"} className="w-full rounded-2xl border border-[#ddd4c7] bg-white px-4 py-3 text-sm outline-none focus:border-[#87a07e]" />
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder={lang === "darija" ? "شنو تبدل عندك؟" : "Qu'est-ce qui a change ?"} className="min-h-32 w-full rounded-2xl border border-[#ddd4c7] bg-white px-4 py-3 text-sm outline-none focus:border-[#87a07e]" />
          <div className="grid gap-3">
            <p className="text-sm font-medium text-stone-900">{lang === "darija" ? "التقييم" : "Note"}</p>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <button key={index} onClick={() => setRating(index + 1)} className={`rounded-full border px-4 py-2 text-sm ${rating >= index + 1 ? "border-[#6d8366] bg-[#eef3ea] text-stone-900" : "border-[#ddd4c7] bg-white text-stone-600"}`}>
                  {index + 1}
                </button>
              ))}
            </div>
          </div>
          <FilePicker
            label={lang === "darija" ? "صورة اختيارية" : "Photo optionnelle"}
            value={image || contentFallbackImage()}
            recommended={lang === "darija" ? "مقاس مناسب: 1080x1350" : "Taille conseillee: 1080x1350"}
            onChange={(next) => setImage(next)}
          />
          <button
            onClick={() => {
              if (!name.trim() || !comment.trim()) return;
              onSubmit({
                id: crypto.randomUUID(),
                name: name.trim(),
                comment: comment.trim(),
                rating,
                image,
                approved: false,
                createdAt: Date.now(),
              });
            }}
            className="w-full rounded-full bg-[#6d8366] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#5d7456]"
          >
            {lang === "darija" ? "صيفطي التجربة" : "Envoyer l'avis"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function contentFallbackImage() {
  return "https://source.unsplash.com/featured/700x700/?portrait,woman,soft-light,beauty";
}

function AdminPanel({
  lang,
  setLang,
  content,
  reviews,
  onBack,
  onPatchContent,
  onPatchReviews,
}: {
  lang: Lang;
  setLang: (lang: Lang) => void;
  content: Content;
  reviews: Review[];
  onBack: () => void;
  onPatchContent: (mutator: (draft: Content) => void) => void;
  onPatchReviews: (mutator: (draft: Review[]) => void) => void;
}) {
  const [tab, setTab] = useState<"general" | "hero" | "story" | "beforeafter" | "stats" | "testimonials" | "products" | "quiz" | "diagnosis" | "images" | "reviews">("general");

  const patch = (mutator: (draft: Content) => void) => onPatchContent(mutator);

  const tabs = [
    ["general", "General"],
    ["hero", "Hero"],
    ["story", "Story"],
    ["beforeafter", "Before/After"],
    ["stats", "Stats"],
    ["testimonials", "Testimonials"],
    ["products", "Products"],
    ["quiz", "Quiz"],
    ["diagnosis", "Diagnosis"],
    ["images", "Images"],
    ["reviews", "Reviews"],
  ] as const;

  const updateProduct = (index: number, mutator: (product: Product) => void) =>
    patch((draft) => {
      mutator(draft.products[index]);
    });

  const updateTestimonial = (index: number, mutator: (item: Testimonial) => void) =>
    patch((draft) => {
      mutator(draft.testimonials[index]);
    });

  const updateQuestion = (index: number, mutator: (item: QuizQuestion) => void) =>
    patch((draft) => {
      mutator(draft.quiz.questions[index]);
    });

  return (
    <div className="min-h-screen bg-[#f6f0e7] text-stone-900">
      <header className="sticky top-0 z-30 border-b border-[#ded6c8] bg-[#f8f3ea]/92 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium tracking-[0.24em] text-[#6d8366]">SABREIN</p>
              <p className="text-xs text-stone-500">Hidden admin dashboard</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full border border-[#ddd4c7] bg-white px-2 py-1 text-xs font-medium">
                <button className={`rounded-full px-3 py-1 ${lang === "darija" ? "bg-[#6d8366] text-white" : "text-stone-500"}`} onClick={() => setLang("darija")}>Darija</button>
                <button className={`rounded-full px-3 py-1 ${lang === "fr" ? "bg-[#6d8366] text-white" : "text-stone-500"}`} onClick={() => setLang("fr")}>FR</button>
              </div>
              <button onClick={onBack} className="rounded-full border border-[#d7cdbf] bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-[#9eb394]">Back to store</button>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {tabs.map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${tab === key ? "bg-[#6d8366] text-white" : "border border-[#d7cdbf] bg-white text-stone-600"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {tab === "general" ? (
          <div className="space-y-5">
            <Card>
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">General settings</h2>
                <PairEditor label="Guarantee text" value={content.settings.guarantee} onChange={(langKey, next) => patch((draft) => { draft.settings.guarantee[langKey] = next; })} multiline />
                <PairEditor label="Scarcity text" value={content.settings.scarcity} onChange={(langKey, next) => patch((draft) => { draft.settings.scarcity[langKey] = next; })} multiline />
                <PairEditor label="Shipping text" value={content.settings.shipping} onChange={(langKey, next) => patch((draft) => { draft.settings.shipping[langKey] = next; })} />
                <PairEditor label="COD text" value={content.settings.cod} onChange={(langKey, next) => patch((draft) => { draft.settings.cod[langKey] = next; })} />
                <PairEditor label="Review CTA" value={content.settings.reviewCta} onChange={(langKey, next) => patch((draft) => { draft.settings.reviewCta[langKey] = next; })} />
                <label className="grid gap-2 text-sm font-medium">
                  WhatsApp link
                  <input value={content.settings.whatsappLink} onChange={(e) => patch((draft) => { draft.settings.whatsappLink = e.target.value; })} className="rounded-2xl border border-[#ddd4c7] bg-white px-4 py-3 text-sm outline-none focus:border-[#87a07e]" />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Bundle price
                  <input value={content.settings.bundlePrice} onChange={(e) => patch((draft) => { draft.settings.bundlePrice = e.target.value; })} className="rounded-2xl border border-[#ddd4c7] bg-white px-4 py-3 text-sm outline-none focus:border-[#87a07e]" />
                </label>
              </div>
            </Card>
          </div>
        ) : null}

        {tab === "hero" ? (
          <div className="space-y-5">
            <Card>
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Hero copy</h2>
                <PairEditor label="Headline" value={content.hero.headline} onChange={(langKey, next) => patch((draft) => { draft.hero.headline[langKey] = next; })} multiline />
                <PairEditor label="Subtext" value={content.hero.subtext} onChange={(langKey, next) => patch((draft) => { draft.hero.subtext[langKey] = next; })} multiline />
                <PairEditor label="Primary CTA" value={content.hero.cta} onChange={(langKey, next) => patch((draft) => { draft.hero.cta[langKey] = next; })} />
                <PairEditor label="Secondary CTA" value={content.hero.secondaryCta} onChange={(langKey, next) => patch((draft) => { draft.hero.secondaryCta[langKey] = next; })} />
              </div>
            </Card>
          </div>
        ) : null}

        {tab === "story" ? (
          <div className="space-y-4">
            {content.storyBlocks.map((block, index) => (
              <Card key={index}>
                <PairEditor label={`Story block ${index + 1} title`} value={block.title} onChange={(langKey, next) => patch((draft) => { draft.storyBlocks[index].title[langKey] = next; })} />
                <div className="mt-4">
                  <PairEditor label="Body" value={block.body} onChange={(langKey, next) => patch((draft) => { draft.storyBlocks[index].body[langKey] = next; })} multiline />
                </div>
              </Card>
            ))}
          </div>
        ) : null}

        {tab === "beforeafter" ? (
          <div className="space-y-5">
            <Card>
              <PairEditor label="Section title" value={content.beforeAfter.title} onChange={(langKey, next) => patch((draft) => { draft.beforeAfter.title[langKey] = next; })} multiline />
              <div className="mt-4">
                <PairEditor label="Section subtitle" value={content.beforeAfter.subtitle} onChange={(langKey, next) => patch((draft) => { draft.beforeAfter.subtitle[langKey] = next; })} multiline />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <PairEditor label="Before label" value={content.beforeAfter.beforeLabel} onChange={(langKey, next) => patch((draft) => { draft.beforeAfter.beforeLabel[langKey] = next; })} />
                <PairEditor label="After label" value={content.beforeAfter.afterLabel} onChange={(langKey, next) => patch((draft) => { draft.beforeAfter.afterLabel[langKey] = next; })} />
              </div>
            </Card>
          </div>
        ) : null}

        {tab === "stats" ? (
          <div className="space-y-4">
            {content.stats.map((stat, index) => (
              <Card key={index}>
                <label className="grid gap-2 text-sm font-medium">
                  Percentage value
                  <input type="number" value={stat.value} onChange={(e) => patch((draft) => { draft.stats[index].value = Number(e.target.value); })} className="rounded-2xl border border-[#ddd4c7] bg-white px-4 py-3 text-sm outline-none focus:border-[#87a07e]" />
                </label>
                <div className="mt-4">
                  <PairEditor label="Stat label" value={stat.label} onChange={(langKey, next) => patch((draft) => { draft.stats[index].label[langKey] = next; })} multiline />
                </div>
              </Card>
            ))}
          </div>
        ) : null}

        {tab === "testimonials" ? (
          <div className="space-y-4">
            {content.testimonials.map((item, index) => (
              <Card key={item.id}>
                <label className="grid gap-2 text-sm font-medium">
                  Name
                  <input value={item.name} onChange={(e) => updateTestimonial(index, (draft) => { draft.name = e.target.value; })} className="rounded-2xl border border-[#ddd4c7] bg-white px-4 py-3 text-sm outline-none focus:border-[#87a07e]" />
                </label>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <PairEditor label="City" value={item.city} onChange={(langKey, next) => updateTestimonial(index, (draft) => { draft.city[langKey] = next; })} />
                </div>
                <div className="mt-4">
                  <PairEditor label="Comment" value={item.comment} onChange={(langKey, next) => updateTestimonial(index, (draft) => { draft.comment[langKey] = next; })} multiline />
                </div>
                <label className="mt-4 grid gap-2 text-sm font-medium">
                  Rating
                  <input type="number" min={1} max={5} value={item.rating} onChange={(e) => updateTestimonial(index, (draft) => { draft.rating = Number(e.target.value); })} className="rounded-2xl border border-[#ddd4c7] bg-white px-4 py-3 text-sm outline-none focus:border-[#87a07e]" />
                </label>
              </Card>
            ))}
          </div>
        ) : null}

        {tab === "products" ? (
          <div className="space-y-4">
            {content.products.map((product, index) => (
              <Card key={product.id}>
                <PairEditor label="Step label" value={product.step} onChange={(langKey, next) => updateProduct(index, (draft) => { draft.step[langKey] = next; })} />
                <div className="mt-4">
                  <PairEditor label="Product name" value={product.name} onChange={(langKey, next) => updateProduct(index, (draft) => { draft.name[langKey] = next; })} />
                </div>
                <div className="mt-4">
                  <PairEditor label="What it does" value={product.what} onChange={(langKey, next) => updateProduct(index, (draft) => { draft.what[langKey] = next; })} multiline />
                </div>
                <div className="mt-4">
                  <PairEditor label="Why it matters" value={product.why} onChange={(langKey, next) => updateProduct(index, (draft) => { draft.why[langKey] = next; })} multiline />
                </div>
                <div className="mt-4">
                  <PairEditor label="How to use" value={product.how} onChange={(langKey, next) => updateProduct(index, (draft) => { draft.how[langKey] = next; })} multiline />
                </div>
              </Card>
            ))}
          </div>
        ) : null}

        {tab === "quiz" ? (
          <div className="space-y-4">
            <Card>
              <PairEditor label="Quiz intro" value={content.quiz.intro} onChange={(langKey, next) => patch((draft) => { draft.quiz.intro[langKey] = next; })} multiline />
              <div className="mt-4">
                <PairEditor label="Quiz note" value={content.quiz.note} onChange={(langKey, next) => patch((draft) => { draft.quiz.note[langKey] = next; })} multiline />
              </div>
            </Card>
            {content.quiz.questions.map((question, index) => (
              <Card key={question.id}>
                <PairEditor label={`Question ${index + 1}`} value={question.question} onChange={(langKey, next) => updateQuestion(index, (draft) => { draft.question[langKey] = next; })} multiline />
                <div className="mt-4 space-y-3">
                  {question.answers.map((answer, answerIndex) => (
                    <div key={answer.id} className="rounded-2xl border border-[#e4dac9] bg-[#fbf8f2] p-4">
                      <PairEditor label={`Answer ${answerIndex + 1}`} value={answer.label} onChange={(langKey, next) => updateQuestion(index, (draft) => { draft.answers[answerIndex].label[langKey] = next; })} />
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        ) : null}

        {tab === "diagnosis" ? (
          <div className="space-y-4">
            <Card>
              <PairEditor label="Diagnosis title" value={content.diagnosis.title} onChange={(langKey, next) => patch((draft) => { draft.diagnosis.title[langKey] = next; })} multiline />
              <div className="mt-4">
                <PairEditor label="Diagnosis intro" value={content.diagnosis.intro} onChange={(langKey, next) => patch((draft) => { draft.diagnosis.intro[langKey] = next; })} multiline />
              </div>
              <div className="mt-4">
                <PairEditor label="Reveal CTA" value={content.diagnosis.revealCta} onChange={(langKey, next) => patch((draft) => { draft.diagnosis.revealCta[langKey] = next; })} />
              </div>
            </Card>

            {Object.entries(content.diagnosis.templates).map(([key, value]) => (
              <Card key={key}>
                <PairEditor label={key} value={value} onChange={(langKey, next) => patch((draft) => { draft.diagnosis.templates[key as keyof Content["diagnosis"]["templates"]][langKey] = next; })} multiline />
              </Card>
            ))}
          </div>
        ) : null}

        {tab === "images" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <FilePicker label="Logo" value={content.settings.logoImage} recommended="Logo: 512x512" onChange={(next) => patch((draft) => { draft.settings.logoImage = next; })} />
            </Card>
            <Card>
              <FilePicker label="Hero image" value={content.settings.heroImage} recommended="Hero: 1920x1080" onChange={(next) => patch((draft) => { draft.settings.heroImage = next; })} />
            </Card>
            <Card>
              <FilePicker label="Background image" value={content.settings.backgroundImage} recommended="Background: 1920x1200" onChange={(next) => patch((draft) => { draft.settings.backgroundImage = next; })} />
            </Card>
            <Card>
              <FilePicker label="Before image" value={content.beforeAfter.beforeImage} recommended="Before/After: 1080x1350" onChange={(next) => patch((draft) => { draft.beforeAfter.beforeImage = next; })} />
            </Card>
            <Card>
              <FilePicker label="After image" value={content.beforeAfter.afterImage} recommended="Before/After: 1080x1350" onChange={(next) => patch((draft) => { draft.beforeAfter.afterImage = next; })} />
            </Card>
            {content.testimonials.map((item, index) => (
              <Card key={item.id}>
                <FilePicker label={`Testimonial image ${index + 1}`} value={item.image} recommended="Testimonial: 1080x1080" onChange={(next) => updateTestimonial(index, (draft) => { draft.image = next; })} />
              </Card>
            ))}
            {content.products.map((item, index) => (
              <Card key={item.id}>
                <FilePicker label={`Product image ${index + 1}`} value={item.image} recommended="Product: 1200x1200" onChange={(next) => updateProduct(index, (draft) => { draft.image = next; })} />
              </Card>
            ))}
          </div>
        ) : null}

        {tab === "reviews" ? (
          <div className="space-y-4">
            <Card>
              <h2 className="text-xl font-semibold">Pending approvals</h2>
              <div className="mt-4 space-y-3">
                {reviews.filter((review) => !review.approved).map((review) => (
                  <div key={review.id} className="rounded-2xl border border-[#e0d6c8] bg-white p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-medium">{review.name}</p>
                        <p className="text-sm text-stone-600">{review.comment}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => onPatchReviews((draft) => { const target = draft.find((item) => item.id === review.id); if (target) target.approved = true; })} className="rounded-full bg-[#6d8366] px-4 py-2 text-sm font-medium text-white">Approve</button>
                        <button onClick={() => onPatchReviews((draft) => { const index = draft.findIndex((item) => item.id === review.id); if (index >= 0) draft.splice(index, 1); })} className="rounded-full border border-[#d7cdbf] bg-white px-4 py-2 text-sm font-medium text-stone-700">Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
                {!reviews.some((review) => !review.approved) ? <p className="text-sm text-stone-500">No pending reviews.</p> : null}
              </div>
            </Card>
            <Card>
              <h2 className="text-xl font-semibold">Published reviews</h2>
              <div className="mt-4 space-y-3">
                {reviews.filter((review) => review.approved).map((review) => (
                  <div key={review.id} className="rounded-2xl border border-[#e0d6c8] bg-white p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{review.name}</p>
                        <p className="text-sm text-stone-600">{review.comment}</p>
                      </div>
                      <button onClick={() => onPatchReviews((draft) => { const target = draft.find((item) => item.id === review.id); if (target) target.approved = false; })} className="rounded-full border border-[#d7cdbf] bg-white px-4 py-2 text-sm font-medium text-stone-700">Unpublish</button>
                    </div>
                  </div>
                ))}
                {!reviews.some((review) => review.approved) ? <p className="text-sm text-stone-500">No published reviews yet.</p> : null}
              </div>
            </Card>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default App;
