/**
 * All website copy and contact details, in one place.
 *
 * Source: "AMK website content.pdf" (source-assets/), collected from the previous AMK Foods Exports
 * site. Text is kept as written there, with spelling made consistent: one company name, one
 * spelling of the founder's surname, one address and phone format, and "incorporated as".
 * Product names are as printed on the jar and pack labels.
 */

import { catalogueImages, type CatalogueImageId } from "./catalogue-images";

export const company = {
  name: "AMK Food Export (Pvt) Ltd",
  shortName: "AMK",
  founded: 1989,
  incorporated: "4 July 2001",
  tagline: "Authentic Sri Lankan flavors exported worldwide since 1989.",
  slogan: "Enjoy life's tastiest pleasures with AMK",
  certifications: ["ISO 22000", "GMP", "HACCP"],
  markets: ["USA", "Australia", "Canada", "New Zealand", "Korea", "Switzerland", "Japan"],
  logo: { src: "/images/brand/amk-logo.png", width: 250, height: 150 },
  /**
   * Animated logo with a light sweep (header). The 280 × 180 canvas has a 15-unit clear margin
   * around the 250 × 150 logo, so it is drawn slightly larger to match the static logo's size.
   */
  logoAnimated: { src: "/amk-logo-shine.svg", width: 280, height: 180 },
} as const;

export const contact = {
  address: {
    lines: ["No. 62, Katuwana Industrial Zone", "Homagama", "Sri Lanka"],
    street: "No. 62, Katuwana Industrial Zone",
    locality: "Homagama",
    country: "LK",
  },
  phones: [
    { label: "+94 11 285 5634", href: "tel:+94112855634" },
    { label: "+94 11 289 2215", href: "tel:+94112892215" },
  ],
  fax: "+94 11 274 8010",
  email: "amkfood62@gmail.com",
  facebook: "https://www.facebook.com/profile.php?id=61556638352835",
  map: {
    // Google Maps listing "AMK Foods (Pvt) Ltd", as embedded on the previous site.
    embed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3961.496947536269!2d80.00405217456922!3d6.830861119516171!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae251f64f04abe9%3A0x5bd6da2580959a1!2sAMK%20Foods%20(Pvt)%20Ltd!5e0!3m2!1sen!2slk!4v1696747768666!5m2!1sen!2slk",
    link: "https://www.google.com/maps?q=6.830861,80.004052",
    lat: 6.830861,
    lng: 80.004052,
  },
} as const;

export const story = {
  kicker: "Our story",
  title: "Authentic Sri Lankan flavors, exported worldwide since 1989.",
  paragraphs: [
    "AMK was founded in 1989. It later became AMK Food Export (Pvt) Ltd when incorporated as a limited liability company on 4 July 2001. The company is situated within the Homagama Industrial Zone and boasts a well-equipped, certified modern factory.",
    "AMK Foods specializes in preparing preservative-free bottled delicacies, locking in the flavor of 100% natural ingredients. It is one of the market leaders in the field of processed foods in Sri Lanka and enjoys an exceptional reputation in the USA, Australia, Canada, New Zealand, Korea, Switzerland, Japan, and other prestigious markets.",
    "There are more than 100 food items available under the categories of Sambol, Fried Delicacies, Curries, Pickles, Mallums, Curry Pastes, Brined vegetables, Chutneys, Jam, Spices, Curry powders, Dehydrated products, Rice, Dry fish, and Sweets. These products are sold around the globe and are a popular pick because of their fresh and natural flavor.",
    "AMK Food Export believes that customer and supplier satisfaction are of utmost importance.",
  ],
  facts: [
    { value: "1989", label: "Founded" },
    { value: "2001", label: "Incorporated" },
    { value: "100+", label: "Food items" },
    { value: "ISO 22000", label: "GMP · HACCP certified" },
  ],
} as const;

export const founder = {
  kicker: "Leadership",
  name: "Mr. Ranjith Attanayake",
  role: "Founder / Chairman",
  photo: { src: "/images/brand/ranjith-attanayake.webp", width: 300, height: 318 },
  paragraphs: [
    "AMK, the brainchild of Ranjith Attanayake, who in his formative years majored in agricultural machinery in Japan, was inspired in 1989 to provide a service to bring a little bit of home to the many Sri Lankan expatriates, and this was the beginning of AMK Exports (Pvt) Ltd.",
    "Our definition begins with real food made with simple, environmentally friendly ingredients, crafted with care using ethical sourcing. Supported by an experienced team educated both here and abroad and maintaining sustainable practices, food that is safe, delicious, and available at a fair price - all three without compromise.",
    "Over the last ten years, we have made significant growth by transitioning our portfolio toward a healthier future. We chose this path because we recognized the dramatic changes taking place in our industry and that real and healthier food was better for our consumers and better for our business.",
    "With a heritage of over 30 years in providing safe and simple foods that are affordable and accessible, we now export to countries including the US, Canada, Australia, and New Zealand, to mention a few. Our brands have and will continue to play an important role in “the moments that matter” in people’s lives.",
  ],
} as const;

export type ProductGroup = {
  id: string;
  name: string;
  image: string;
  /** Product names as printed on the labels in the photo. */
  products: string[];
  /** Shown after the list when the photo holds more products than the labels let us read. */
  more?: string;
};

export const productsIntro = {
  kicker: "Our products",
  title: "Handpicked ranges crafted for global taste and trusted export quality.",
  text: "Browse AMK categories to explore products by taste, format, and regional preference. More than 100 food items, all prepared without preservatives.",
  allCategories: [
    "Sambol",
    "Fried Delicacies",
    "Curries",
    "Pickles",
    "Mallums",
    "Curry Pastes",
    "Brined vegetables",
    "Chutneys",
    "Jam",
    "Spices",
    "Curry powders",
    "Dehydrated products",
    "Rice",
    "Dry fish",
    "Sweets",
  ],
} as const;

/** Ranges without single-product photos yet: shown as group photos (600 × 400). */
export const moreRanges: ProductGroup[] = [
  {
    id: "curries-pastes",
    name: "Curries & curry pastes",
    image: "/images/products/curries-pastes.webp",
    products: [
      "Chicken Curry",
      "Beef/Mutton Curry",
      "Fish Curry",
      "Biriyani",
      "Pork Curry Paste",
      "Paste for Yellow Rice",
      "Goraka Paste",
    ],
  },
  {
    id: "chilli",
    name: "Chilli",
    image: "/images/products/chilli.webp",
    products: ["Crushed Chilli", "Chilli Powder"],
  },
];

export type RiceVariety = {
  id: string;
  /** Name as printed on the pouch label. */
  name: string;
  /** Short name for the slider's navigation. */
  short: string;
  kind: "White rice" | "Red rice";
  description: string;
  /** Cut-out pouch photo (transparent WebP). */
  image: { src: string; width: number; height: number };
  /** Background tint for this variety (multiplied over the rice-field scene). */
  tone: string;
};

/** Rice pouch collection: names, weight and origin as printed on the 1 kg pouches. */
export const riceCollection = {
  kicker: "Rice collection",
  title: "AMK Sri Lankan Rice Pouch Collection",
  weight: "1 kg (2.2 lb)",
  origin: "Product of Sri Lanka",
  varieties: [
    {
      id: "muthu-samba",
      name: "Muthu Samba Rice",
      short: "Muthu Samba",
      kind: "White rice",
      description:
        "Small, pearl-like samba grains that cook up soft and fragrant: a Sri Lankan favourite for everyday rice and curry.",
      image: { src: "/images/rice/amk-rice-muthu-samba.webp", width: 346, height: 481 },
      tone: "#f5ead0",
    },
    {
      id: "red-samba-kekulu",
      name: "Red Samba Kekulu Rice",
      short: "Red Samba Kekulu",
      kind: "Red rice",
      description:
        "Red samba grains in their raw (kekulu) form, with a nutty flavour that holds its own beside rich curries.",
      image: { src: "/images/rice/amk-rice-red-samba-kekulu.webp", width: 348, height: 481 },
      tone: "#f0d3c3",
    },
    {
      id: "lanka-white",
      name: "Lanka White Rice",
      short: "Lanka White",
      kind: "White rice",
      description:
        "Everyday white rice from Sri Lanka, light and fluffy for a classic plate of rice and curry.",
      image: { src: "/images/rice/amk-rice-lanka-white.webp", width: 347, height: 480 },
      tone: "#eeeedb",
    },
    {
      id: "red-keeri-samba",
      name: "Red Keeri Samba Rice",
      short: "Red Keeri Samba",
      kind: "Red rice",
      description:
        "The tiny, aromatic keeri samba grain in its red form, full of flavour and colour.",
      image: { src: "/images/rice/amk-rice-red-keeri-samba.webp", width: 348, height: 481 },
      tone: "#efcfc0",
    },
    {
      id: "white-keeri-samba",
      name: "White Keeri Samba Rice",
      short: "White Keeri Samba",
      kind: "White rice",
      description:
        "The small, fragrant keeri samba grain prized for biryani, lamprais and festive meals.",
      image: { src: "/images/rice/amk-rice-white-keeri-samba.webp", width: 344, height: 479 },
      tone: "#f6e6c3",
    },
    {
      id: "jaffna-red-nadu",
      name: "Jaffna Red Boiled Rice · Red Nadu",
      short: "Jaffna Red Nadu",
      kind: "Red rice",
      description:
        "A northern staple: red nadu rice, parboiled for firm, separate grains with a hearty bite.",
      image: { src: "/images/rice/amk-rice-jaffna-red-nadu.webp", width: 347, height: 480 },
      tone: "#e9cab7",
    },
    {
      id: "kiribath",
      name: "Kiribath Rice",
      short: "Kiribath",
      kind: "White rice",
      description:
        "Chosen for kiribath, Sri Lanka's milk rice: cooked in coconut milk and cut into diamonds for Avurudu, birthdays and new beginnings.",
      image: { src: "/images/rice/amk-rice-kiribath.webp", width: 349, height: 480 },
      tone: "#f7efd9",
    },
    {
      id: "red-raw",
      name: "Red Raw Rice",
      short: "Red Raw",
      kind: "Red rice",
      description:
        "Red rice, raw and not parboiled, keeping its natural colour and an earthy, wholesome taste.",
      image: { src: "/images/rice/amk-rice-red-raw.webp", width: 349, height: 479 },
      tone: "#ecc9bc",
    },
  ] satisfies RiceVariety[],
} as const;

export type SpiceProduct = {
  id: string;
  /** Name as printed on the pouch label. */
  name: string;
  /** Short name for the slider's navigation. */
  short: string;
  kind: "Whole spice" | "Crushed spice";
  /** Net weight as printed on the pouch. */
  weight: string;
  description: string;
  /** Cut-out pouch photo (transparent WebP). */
  image: { src: string; width: number; height: number };
  /** Background tint for this spice (multiplied over the spice scene). */
  tone: string;
};

/** Premium spice pouches: names and net weights as printed on the pouches. */
export const spiceCollection = {
  kicker: "Spice collection",
  title: "AMK Premium Sri Lankan Spice Collection",
  origin: "All natural · Product of Sri Lanka",
  products: [
    {
      id: "ceylon-cloves",
      name: "Ceylon Cloves",
      short: "Cloves",
      kind: "Whole spice",
      weight: "50 g (1.76 oz)",
      description:
        "Whole Ceylon clove buds, warm, sweet and pungent: for biryani, curries, pickles and spiced tea.",
      image: { src: "/images/spices/amk-spice-ceylon-cloves.webp", width: 343, height: 502 },
      tone: "#ecd3bf",
    },
    {
      id: "ceylon-cardamom",
      name: "Ceylon Cardamom",
      short: "Cardamom",
      kind: "Whole spice",
      weight: "50 g (1.76 oz)",
      description:
        "Green cardamom pods with a fresh, floral aroma, for milk tea, sweets, rice and slow-cooked curries.",
      image: { src: "/images/spices/amk-spice-ceylon-cardamom.webp", width: 333, height: 502 },
      tone: "#e6e5c6",
    },
    {
      id: "cinnamon-quills",
      name: "Ceylon Cinnamon Quills",
      short: "Cinnamon Quills",
      kind: "Whole spice",
      weight: "25 g (0.88 oz)",
      description:
        "True Ceylon cinnamon, its thin bark rolled into layered quills: delicate, sweet and fragrant.",
      image: { src: "/images/spices/amk-spice-cinnamon-quills.webp", width: 348, height: 505 },
      tone: "#f2d9bb",
    },
    {
      id: "cinnamon-stick",
      name: "Ceylon Cinnamon Stick",
      short: "Cinnamon Stick",
      kind: "Whole spice",
      weight: "100 g (3.52 oz)",
      description:
        "Ceylon cinnamon cut into sticks, ready to drop into curries, rice, desserts and warm drinks.",
      image: { src: "/images/spices/amk-spice-cinnamon-stick.webp", width: 351, height: 508 },
      tone: "#eed0b0",
    },
    {
      id: "black-pepper-corn",
      name: "Ceylon Black Pepper Corn",
      short: "Black Pepper",
      kind: "Whole spice",
      weight: "80 g (2.82 oz)",
      description:
        "Bold Sri Lankan black peppercorns, for grinding fresh into curries, soups and marinades.",
      image: { src: "/images/spices/amk-spice-black-pepper-corn.webp", width: 342, height: 505 },
      tone: "#e2d7c8",
    },
    {
      id: "crushed-pepper",
      name: "Crushed Pepper",
      short: "Crushed Pepper",
      kind: "Crushed spice",
      weight: "50 g (1.76 oz)",
      description:
        "Toxin-free black pepper, coarsely crushed and ready to use, for a peppery kick in every dish.",
      image: { src: "/images/spices/amk-spice-crushed-pepper.webp", width: 352, height: 506 },
      tone: "#e8d2bd",
    },
  ] satisfies SpiceProduct[],
} as const;

export type CatalogueProduct = {
  id: string;
  /** Name as printed on the label. */
  name: string;
  /** Second line from the label, e.g. "Spicy chilli mix". */
  note?: string;
  /** Net weight or volume as printed (metric). */
  size?: string;
  image: { src: string; width: number; height: number };
};

export type CatalogueCategory = {
  id: string;
  name: string;
  blurb: string;
  /** Scroll tour of this range on the page, if it has one. */
  tour?: { href: string; label: string };
  products: CatalogueProduct[];
};

const item = (
  id: CatalogueImageId,
  name: string,
  extra: { note?: string; size?: string } = {},
): CatalogueProduct => ({ id, name, ...extra, image: catalogueImages[id] });

/** Every product with its own photo, by category. Cut from the sheets in source-assets/product svg. */
export const catalogue: CatalogueCategory[] = [
  {
    id: "kithul-sweets",
    name: "Kithul treacle & sweets",
    blurb: "Pure kithul palm treacle and jaggery, with traditional sesame sweets.",
    products: [
      item("kithul-treacle-725ml", "Original Kithul Treacle", { size: "725 ml" }),
      item("kithul-treacle-325ml", "Original Kithul Treacle", { size: "325 ml" }),
      item("kithul-jaggery", "Kithul Jaggery", { size: "500 g" }),
      item("jaggery-cubes", "Premium Jaggery Cubes", { size: "500 g" }),
      item("sesame-rolls", "Sesame Rolls", { size: "200 g" }),
      item("sesame-balls", "Sesame Balls", { size: "200 g" }),
    ],
  },
  {
    id: "sambols-chutneys",
    name: "Sambols, chutneys & pastes",
    blurb: "Ready-to-serve Sri Lankan accompaniments and easy sambol mixes.",
    products: [
      item("brinjal-moju", "Brinjal Moju with Red Onion", { size: "350 g" }),
      item("lunumiris", "Lunumiris", { note: "Spicy chilli mix", size: "350 g" }),
      item("mango-chutney", "Mango Chutney", { size: "330 g" }),
      item("tempered-banana-blossom", "Tempered Banana Blossom", { size: "350 g" }),
      item("chinese-chillie-paste", "Chinese Chillie Paste", { size: "350 g" }),
      item("katta-sambol-mix", "Katta Sambol Mix", { note: "Convenient & easy", size: "200 g" }),
      item("seeni-sambol-mix", "Seeni Sambol Mix", { note: "Convenient & easy", size: "200 g" }),
    ],
  },
  {
    id: "fried-delicacies",
    name: "Fried delicacies",
    blurb: "Fried fish, sprats and badun relishes, cooked the Sri Lankan way.",
    products: [
      item("brinjal-sprats", "Brinjal Sprats", { note: "Anchovy & eggplant relish", size: "180 g" }),
      item("ambulthiyal", "Ambulthiyal", { size: "400 g" }),
      item("thalapath-fish-curry", "Thalapath Fish Curry", { size: "180 g" }),
      item("mix-badun", "Mix Badun", { size: "180 g" }),
      item("fried-sprats", "Chilli-Spicy Fried Sprats"),
      item("fried-katta", "Chilli-Spicy Fried Katta", { size: "200 g" }),
      item("fried-thalapath", "Chilli-Spicy Fried Thalapath", { size: "200 g" }),
      item("isso-baduma", "Premium Is-so Baduma", { note: "Prawns badun", size: "200 g" }),
      item("sprats-badun", "Sprats Badun", { size: "150 g" }),
    ],
  },
  {
    id: "brined-vegetables",
    name: "Brined vegetables",
    blurb: "Sri Lankan fruits and vegetables kept in brine, ready to cook.",
    products: [
      item("jak-in-brine", "Jak in Brine"),
      item("veralu-in-brine", "Veralu in Brine"),
      item("kohila-in-brine", "Kohila in Brine"),
      item("dambala-in-brine", "Dambala in Brine"),
      item("innala-in-brine", "Innala in Brine"),
      item("ambarella-in-brine", "Ambarella in Brine"),
      item("breadfruit-in-brine", "Breadfruit in Brine"),
      item("drumstick-in-brine", "Drumstick in Brine"),
      item("polos-maluma-in-brine", "Polos Maluma in Brine"),
      item("kos-maluma-in-brine", "Kos Maluma in Brine"),
      item("polos-in-brine", "Polos in Brine"),
      item("jak-seeds-in-brine", "Jak Fruit Seeds in Brine"),
      item("banana-blossom-in-brine", "Banana Blossom in Brine"),
    ],
  },
  {
    id: "pickles",
    name: "Pickles",
    blurb: "Classic Malay and Jaffna-style pickles.",
    products: [
      item("malay-pickle", "Malay Pickle", { size: "350 g" }),
      item("lime-pickle", "Lime Pickle", { note: "Jaffna style" }),
    ],
  },
  {
    id: "rice",
    name: "Rice",
    blurb: "Sri Lankan red and white rice varieties in 1 kg pouches.",
    tour: { href: "#rice", label: "Take the rice tour" },
    products: riceCollection.varieties.map((v) => ({
      id: v.id,
      name: v.name,
      note: v.kind,
      size: "1 kg",
      image: v.image,
    })),
  },
  {
    id: "spices",
    name: "Spices",
    blurb: "Premium whole and crushed Ceylon spices.",
    tour: { href: "#spices", label: "Take the spice tour" },
    products: spiceCollection.products.map((p) => ({
      id: p.id,
      name: p.name,
      note: p.kind,
      size: p.weight.split(" (")[0],
      image: p.image,
    })),
  },
];

export const factory = {
  kicker: "Our factory",
  title: "A well-equipped, certified modern factory in the Homagama Industrial Zone.",
  paragraphs: [
    "Certification (ISO 22000, GMP, HACCP) from globally recognized bodies in maintaining international standards across operations, including safety and quality, is the fundamental policy in every stage of production.",
    "Continuous improvement and the introduction of novel food items to the existing product range take place from time to time.",
  ],
  /** Photos are 1600 wide; aerial and export-cartons are 1600 × 584, the rest 1600 × 834. */
  photos: [
    { src: "/images/factory/aerial.webp", alt: "Aerial view of the AMK factory among trees", caption: "The factory, Homagama", width: 1600, height: 584, wide: true },
    { src: "/images/factory/production-kitchen.webp", alt: "Stainless-steel production kitchen", caption: "Production kitchen", width: 1600, height: 834 },
    { src: "/images/factory/cooking.webp", alt: "AMK staff in hairnets at the cooking kettles", caption: "Cooking", width: 1600, height: 834 },
    { src: "/images/factory/chilli-sorting.webp", alt: "Workers sorting dried red chillies by hand", caption: "Sorting chillies by hand", width: 1600, height: 834 },
    { src: "/images/factory/lab-testing.webp", alt: "Lab technician testing a sample", caption: "Quality testing", width: 1600, height: 834 },
    { src: "/images/factory/export-cartons.webp", alt: "Export cartons stacked in the warehouse", caption: "Packed for export", width: 1600, height: 584, wide: true },
    { src: "/images/factory/loading.webp", alt: "Container lorry and delivery truck in the factory yard", caption: "Loading", width: 1600, height: 834 },
    { src: "/images/factory/team.webp", alt: "The AMK team outside the factory", caption: "The AMK team", width: 1600, height: 834, full: true },
  ],
} as const;

export const enquiry = {
  kicker: "Contact",
  title: "Get in touch",
  text: "Tell us what you need and our export team will reach you with the right product solution.",
} as const;

export const navigation = [
  { href: "#story", label: "Story" },
  { href: "#about", label: "About" },
  { href: "#products", label: "Products" },
  { href: "#factory", label: "Factory" },
  { href: "#contact", label: "Contact" },
] as const;
