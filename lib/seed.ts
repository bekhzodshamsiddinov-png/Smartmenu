import type { Addon, Item, MenuData, T3 } from "./types";

/** Holland — Fries & Cheese. Data taken from the restaurant's printed menu (MENU_HOLLAND_uzb.psd). */

const P = (slug: string) => `/holland/${slug}.jpg`;
const M = (slug: string) => `/models/holland/${slug}.glb`;

const sauce = (id: string, uz: string, ru: string, en: string): Addon => ({ id, name: { uz, ru, en }, price: 5000 });
const S_BERLIN = sauce("a-berlin", "Berlin sous", "Соус Берлин", "Berlin sauce");
const S_BURGER = sauce("a-burger", "Burger sous", "Бургер-соус", "Burger sauce");
const S_BBQ = sauce("a-bbq", "BBQ sous", "Соус BBQ", "BBQ sauce");
const S_TRUFFLE = sauce("a-truffle", "Truffel mayo", "Трюфельный майонез", "Truffle mayo");
const S_KETCHUP = sauce("a-ketchup", "Mayonez / ketchup", "Майонез / кетчуп", "Mayo / ketchup");
const ALL_SAUCES = [S_BERLIN, S_BURGER, S_BBQ, S_TRUFFLE, S_KETCHUP];

const t = (uz: string, ru: string, en: string): T3 => ({ uz, ru, en });
const why = (itemId: string, uz: string, ru: string, en: string) => ({ itemId, reason: t(uz, ru, en) });

type Base = Omit<Item, "available" | "badges" | "image" | "model3d"> & { badges?: Item["badges"]; slug: string };
const item = ({ slug, badges = [], ...rest }: Base): Item => ({
  ...rest,
  badges,
  image: P(slug),
  model3d: M(slug),
  available: true,
});

const items: Item[] = [
  /* ---- Fri konusda ---- */
  item({
    id: "h-fries-classic", slug: "fries-classic", categoryId: "c-cone", sort: 1,
    name: t("Fries Holland Classic", "Fries Holland Classic", "Fries Holland Classic"),
    desc: t("Kartoshka fri, sous, trufelli mayonez", "Картофель фри, соус, трюфельный майонез", "French fries, sauce, truffle mayo"),
    price: 28000, addons: ALL_SAUCES,
    suggest: why("h-sauce-berlin", "Friga Holland firma sousi", "Фирменный соус к фри", "Our signature sauce for fries"),
  }),
  item({
    id: "h-fries-spicy", slug: "fries-spicy", categoryId: "c-cone", sort: 2,
    name: t("Fries Holland Spicy", "Fries Holland Spicy", "Fries Holland Spicy"),
    desc: t("Kartoshka fri, achchiq sous, xalapenyo", "Картофель фри, острый соус, халапеньо", "French fries, hot sauce, jalapeño"),
    price: 32000, addons: ALL_SAUCES, badges: ["spicy"],
    suggest: why("h-sauce-mayo", "Achchiqni mayin mayonez yumshatadi", "Майонез смягчит остроту", "Creamy mayo cools the heat"),
  }),
  item({
    id: "h-fries-sausage", slug: "fries-sausage", categoryId: "c-cone", sort: 3,
    name: t("Fries Holland Sausage", "Fries Holland Sausage", "Fries Holland Sausage"),
    desc: t("Kartoshka fri, sous, mayonez, ketchup, sosiska", "Картофель фри, соус, майонез, кетчуп, сосиска", "French fries, sauce, mayo, ketchup, sausage"),
    price: 28000, addons: ALL_SAUCES,
    suggest: why("h-sauce-bbq", "Sosiskaga dudlangan BBQ sousi", "К сосиске — копчёный соус BBQ", "Smoky BBQ sauce for the sausage"),
  }),
  item({
    id: "h-fries-chicken-stick", slug: "fries-chicken-stick", categoryId: "c-cone", sort: 4,
    name: t("Holland Chicken Stick", "Holland Chicken Stick", "Holland Chicken Stick"),
    desc: t("Kartoshka fri, sous, trufelli mayonez, tovuq", "Картофель фри, соус, трюфельный майонез, курица", "French fries, sauce, truffle mayo, chicken"),
    price: 39000, addons: ALL_SAUCES,
    suggest: why("h-sauce-burger", "Tovuqqa Holland burger sousi", "К курице — фирменный бургер-соус", "Our burger sauce suits the chicken"),
  }),
  item({
    id: "h-fries-special", slug: "fries-special", categoryId: "c-cone", sort: 5,
    name: t("Fries Holland Special", "Fries Holland Special", "Fries Holland Special"),
    desc: t("Kartoshka fri, mol go'shti, aysberg, rukkola, xalapenyo, Berlin burger sousi", "Картофель фри, говядина, айсберг, руккола, халапеньо, соус Berlin burger", "French fries, beef, iceberg, rocket, jalapeño, Berlin burger sauce"),
    price: 38000, addons: ALL_SAUCES, badges: ["spicy"],
    suggest: why("h-sauce-truffle", "Go'shtga trufelli mayonez juda mos", "К говядине — трюфельный майонез", "Truffle mayo goes well with beef"),
  }),

  /* ---- Loaded fri ---- */
  item({
    id: "h-loaded-cheese", slug: "loaded-cheese", categoryId: "c-loaded", sort: 1,
    name: t("Loaded Cheese", "Loaded Cheese", "Loaded Cheese"),
    desc: t("Kartoshka fri, parmezan pishlog'i, sous, trufelli mayonez", "Картофель фри, пармезан, соус, трюфельный майонез", "French fries, parmesan, sauce, truffle mayo"),
    price: 33000, addons: ALL_SAUCES,
    suggest: why("h-sauce-truffle", "Parmezan va trufel bir-biriga juda mos", "Пармезан и трюфель — идеальная пара", "Parmesan and truffle belong together"),
  }),
  item({
    id: "h-loaded-chicken", slug: "loaded-chicken", categoryId: "c-loaded", sort: 2,
    name: t("Loaded Chicken", "Loaded Chicken", "Loaded Chicken"),
    desc: t("Kartoshka fri, BBQ tovuq, mozarella pishlog'i, ko'k piyoz", "Картофель фри, курица BBQ, моцарелла, зелёный лук", "French fries, BBQ chicken, mozzarella, spring onion"),
    price: 39000, addons: ALL_SAUCES,
    suggest: why("h-sauce-bbq", "BBQ tovuqqa qo'shimcha BBQ sousi", "Ещё соуса BBQ к курице", "Extra BBQ sauce for the chicken"),
  }),
  item({
    id: "h-loaded-sausage", slug: "loaded-sausage", categoryId: "c-loaded", sort: 3,
    name: t("Loaded Sausage", "Loaded Sausage", "Loaded Sausage"),
    desc: t("Kartoshka fri, sosiska, piyoz, sous, ketchup, trufelli mayonez", "Картофель фри, сосиска, лук, соус, кетчуп, трюфельный майонез", "French fries, sausage, onion, sauce, ketchup, truffle mayo"),
    price: 28000, addons: ALL_SAUCES,
    suggest: why("h-sauce-mayo-ketchup", "Klassik mayonez va ketchup", "Классика: майонез и кетчуп", "Classic mayo and ketchup"),
  }),
  item({
    id: "h-loaded-fries", slug: "loaded-fries", categoryId: "c-loaded", sort: 4,
    name: t("Loaded Fries", "Loaded Fries", "Loaded Fries"),
    desc: t("Kartoshka fri, qiyma, aysberg, qizil karam, pomidor, bodring, piyoz, xalapenyo, Berlin burger sousi", "Картофель фри, фарш, айсберг, красная капуста, помидор, огурец, лук, халапеньо, соус Berlin burger", "French fries, minced beef, iceberg, red cabbage, tomato, cucumber, onion, jalapeño, Berlin burger sauce"),
    price: 39000, addons: ALL_SAUCES, badges: ["spicy"],
    suggest: why("h-sauce-berlin", "Yana bir porsiya Berlin sousi", "Ещё порция соуса Berlin", "One more Berlin sauce"),
  }),
  item({
    id: "h-loaded-teriyaki", slug: "loaded-teriyaki", categoryId: "c-loaded", sort: 5,
    name: t("Loaded Teriyaki BBQ", "Loaded Teriyaki BBQ", "Loaded Teriyaki BBQ"),
    desc: t("Kartoshka fri, qarsildoq tovuq, teriyaki sousi, BBQ sousi, mayonez, kunjut", "Картофель фри, хрустящая курица, соус терияки, соус BBQ, майонез, кунжут", "French fries, crispy chicken, teriyaki sauce, BBQ sauce, mayo, sesame"),
    price: 35000, addons: ALL_SAUCES,
    suggest: why("h-sauce-mayo", "Teriyakiga mayin mayonez", "К терияки — нежный майонез", "Creamy mayo with teriyaki"),
  }),

  /* ---- Box ---- */
  item({
    id: "h-box-chicken-cheese", slug: "box-chicken-cheese", categoryId: "c-box", sort: 1,
    name: t("Box Chicken Cheese", "Box Chicken Cheese", "Box Chicken Cheese"),
    desc: t("Kartoshka fri, BBQ tovuq, pishloq, Berlin burger sousi", "Картофель фри, курица BBQ, сыр, соус Berlin burger", "French fries, BBQ chicken, cheese, Berlin burger sauce"),
    price: 55000, addons: ALL_SAUCES,
    suggest: why("h-sauce-bbq", "BBQ tovuqqa BBQ sousi", "К курице BBQ — соус BBQ", "BBQ sauce for the BBQ chicken"),
  }),
  item({
    id: "h-box-beef-rice", slug: "box-beef-rice", categoryId: "c-box", sort: 2,
    name: t("Box Beef Rice", "Box Beef Rice", "Box Beef Rice"),
    desc: t("Aysberg, qizil karam, piyoz, pomidor, bodring, guruch, Berlin burger sousi", "Айсберг, красная капуста, лук, помидор, огурец, рис, соус Berlin burger", "Iceberg, red cabbage, onion, tomato, cucumber, rice, Berlin burger sauce"),
    price: 68000, addons: ALL_SAUCES,
    suggest: why("h-sauce-berlin", "Guruchga qo'shimcha Berlin sousi", "Ещё соуса Berlin к рису", "Extra Berlin sauce for the rice"),
  }),
  item({
    id: "h-box-beef", slug: "box-beef", categoryId: "c-box", sort: 3,
    name: t("Box Beef", "Box Beef", "Box Beef"),
    desc: t("Kartoshka fri, mol go'shti, aysberg, qizil karam, pomidor, bodring, piyoz, Berlin burger sousi", "Картофель фри, говядина, айсберг, красная капуста, помидор, огурец, лук, соус Berlin burger", "French fries, beef, iceberg, red cabbage, tomato, cucumber, onion, Berlin burger sauce"),
    price: 68000, addons: ALL_SAUCES,
    suggest: why("h-sauce-truffle", "Mol go'shtiga trufelli mayonez", "К говядине — трюфельный майонез", "Truffle mayo with the beef"),
  }),
  item({
    id: "h-box-crispy-chicken", slug: "box-crispy-chicken", categoryId: "c-box", sort: 4,
    name: t("Box Crispy Chicken", "Box Crispy Chicken", "Box Crispy Chicken"),
    desc: t("Kartoshka fri, tovuq stripslari, Berlin burger sousi, trufelli mayonez, ketchup", "Картофель фри, куриные стрипсы, соус Berlin burger, трюфельный майонез, кетчуп", "French fries, chicken strips, Berlin burger sauce, truffle mayo, ketchup"),
    price: 45000, addons: ALL_SAUCES,
    suggest: why("h-sauce-burger", "Stripslarga burger sousi", "К стрипсам — бургер-соус", "Burger sauce for the strips"),
  }),

  /* ---- Burger va chiabatta ---- */
  item({
    id: "h-chicken-burger", slug: "chicken-burger", categoryId: "c-burger", sort: 1,
    name: t("Chicken Burger", "Chicken Burger", "Chicken Burger"),
    desc: t("Tovuq stripslari, aysberg, tuzlangan bodring, piyoz, Berlin burger sousi", "Куриные стрипсы, айсберг, маринованный огурец, лук, соус Berlin burger", "Chicken strips, iceberg, pickles, onion, Berlin burger sauce"),
    price: 35000, addons: ALL_SAUCES,
    suggest: why("h-fries-classic", "Burgerga fri bo'lmasa bo'lmaydi", "Бургер без фри — не бургер", "A burger needs fries"),
  }),
  item({
    id: "h-ciabatta-chicken", slug: "ciabatta-chicken", categoryId: "c-burger", sort: 2,
    name: t("Ciabatta Chicken", "Ciabatta Chicken", "Ciabatta Chicken"),
    desc: t("Chiabatta noni, BBQ tovuq, pishloq, Berlin burger sousi", "Чиабатта, курица BBQ, сыр, соус Berlin burger", "Ciabatta, BBQ chicken, cheese, Berlin burger sauce"),
    price: 38000, addons: ALL_SAUCES,
    suggest: why("h-fries-classic", "Chiabattaga klassik fri", "К чиабатте — классический фри", "Classic fries with the ciabatta"),
  }),
  item({
    id: "h-ciabatta-beef", slug: "ciabatta-beef", categoryId: "c-burger", sort: 3,
    name: t("Ciabatta Beef", "Ciabatta Beef", "Ciabatta Beef"),
    desc: t("Chiabatta noni, mol go'shti, aysberg, qizil karam, bodring, pomidor, piyoz, Berlin burger va BBQ sousi", "Чиабатта, говядина, айсберг, красная капуста, огурец, помидор, лук, соусы Berlin burger и BBQ", "Ciabatta, beef, iceberg, red cabbage, cucumber, tomato, onion, Berlin burger and BBQ sauces"),
    price: 55000, addons: ALL_SAUCES,
    suggest: why("h-fries-spicy", "Go'shtli chiabattaga achchiq fri", "К говяжьей чиабатте — острый фри", "Spicy fries with the beef ciabatta"),
  }),

  /* ---- Hot-dog ---- */
  item({
    id: "h-fries-dog", slug: "fries-dog", categoryId: "c-dog", sort: 1,
    name: t("Fries-Dog", "Fries-Dog", "Fries-Dog"),
    desc: t("Kartoshka fri, amerikano sosiskasi, trufelli mayonez, ketchup", "Картофель фри, американская сосиска, трюфельный майонез, кетчуп", "French fries, American sausage, truffle mayo, ketchup"),
    price: 32000, addons: ALL_SAUCES,
    suggest: why("h-sauce-bbq", "Hot-dogga BBQ sousi", "К хот-догу — соус BBQ", "BBQ sauce for the hot dog"),
  }),
  item({
    id: "h-kebab-dog", slug: "kebab-dog", categoryId: "c-dog", sort: 2,
    name: t("Kebab-Dog", "Kebab-Dog", "Kebab-Dog"),
    desc: t("Kartoshka fri, kabob, BBQ sousi, trufelli mayonez, ketchup", "Картофель фри, кебаб, соус BBQ, трюфельный майонез, кетчуп", "French fries, kebab, BBQ sauce, truffle mayo, ketchup"),
    price: 36000, addons: ALL_SAUCES,
    suggest: why("h-sauce-berlin", "Kabobga Berlin sousi", "К кебабу — соус Berlin", "Berlin sauce for the kebab"),
  }),
  item({
    id: "h-chicken-stick", slug: "chicken-stick", categoryId: "c-dog", sort: 3,
    name: t("Chicken Stick", "Chicken Stick", "Chicken Stick"),
    desc: t("Tovuq, pishloq, suxari, trufelli mayonez, burger sousi", "Курица, сыр, сухари, трюфельный майонез, бургер-соус", "Chicken, cheese, breadcrumbs, truffle mayo, burger sauce"),
    price: 28000, addons: ALL_SAUCES,
    suggest: why("h-fries-classic", "Chicken stickka fri", "К чикен-стику — фри", "Fries with the chicken stick"),
  }),

  /* ---- Souslar ---- */
  ...([
    ["h-sauce-berlin", "sauce-berlin", "Berlin sous", "Соус Berlin", "Berlin sauce", "Holland signature sousi", "Фирменный соус Holland", "Holland signature sauce"],
    ["h-sauce-burger", "sauce-burger", "Burger sous", "Бургер-соус", "Burger sauce", "Holland signature sousi", "Фирменный соус Holland", "Holland signature sauce"],
    ["h-sauce-mayo-ketchup", "sauce-mayo-ketchup", "Mayonez / Ketchup", "Майонез / Кетчуп", "Mayo / Ketchup", "Klassik juftlik", "Классическая пара", "The classic pair"],
    ["h-sauce-bbq", "sauce-bbq", "BBQ sous", "Соус BBQ", "BBQ sauce", "Holland signature sousi", "Фирменный соус Holland", "Holland signature sauce"],
    ["h-sauce-truffle", "sauce-truffle", "Truffel mayo", "Трюфельный майонез", "Truffle mayo", "Trufelli mayonez", "Майонез с трюфелем", "Truffle mayonnaise"],
    ["h-sauce-mayo", "sauce-mayo", "Mayonez", "Майонез", "Mayonnaise", "Klassik mayonez", "Классический майонез", "Classic mayonnaise"],
  ] as const).map(([id, slug, uz, ru, en, duz, dru, den], i) =>
    item({ id, slug, categoryId: "c-sauce", sort: i + 1, name: t(uz, ru, en), desc: t(duz, dru, den), price: 5000, weight: "40 g" })
  ),
];

export const seedMenu: MenuData = {
  version: 1,
  settings: {
    name: "Holland",
    tagline: { uz: "Fries & Cheese · Made in Amsterdam", ru: "Fries & Cheese · Made in Amsterdam", en: "Fries & Cheese · Made in Amsterdam" },
    logo: "/holland/logo.jpg",
    cover: "/holland/cover.jpg",
    phone: "+998 90 699 95 95",
    address: "",
    hours: "",
    currency: "so'm",
    serviceFee: 0,
    wifi: "",
    instagram: "",
    telegram: "",
    accent: "#1F6B5C",
    payments: { cash: true, card: true, click: true, payme: true },
    ordering: true,
    mode: "restaurant",
    telegramOrder: "",
    theme: "light",
  },
  categories: [
    { id: "c-cone", name: { uz: "Fri konusda", ru: "Фри в рожке", en: "Fries in a cone" }, emoji: "🍟", sort: 1, active: true },
    { id: "c-loaded", name: { uz: "Loaded fri", ru: "Loaded фри", en: "Loaded fries" }, emoji: "🧀", sort: 2, active: true },
    { id: "c-box", name: { uz: "Box", ru: "Боксы", en: "Boxes" }, emoji: "🥡", sort: 3, active: true },
    { id: "c-burger", name: { uz: "Burger va chiabatta", ru: "Бургер и чиабатта", en: "Burger & ciabatta" }, emoji: "🍔", sort: 4, active: true },
    { id: "c-dog", name: { uz: "Hot-dog", ru: "Хот-доги", en: "Hot dogs" }, emoji: "🌭", sort: 5, active: true },
    { id: "c-sauce", name: { uz: "Signature souslar", ru: "Фирменные соусы", en: "Signature sauces" }, emoji: "🥣", sort: 6, active: true },
  ],
  items,
  tables: Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), name: `Stol ${i + 1}`, zone: "Zal" })),
};
