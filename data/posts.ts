import { stories, extraImages, templateFixes } from "./more-stories";
import { teslaPosts } from "./tesla-posts";
import { CATEGORY_TREE, LEGACY_CATEGORIES, SLUG_TOPIC, parentOf, topicOf } from "../lib/categories";
export type Post = {
  slug: string; title: string; cat: string; sub?: string; date: string;
  excerpt: string; hue: number; demo?: boolean; score?: number; video?: boolean; image?: string; thumb?: string; author?: string; brand?: string; duration?: string;
};

const ex = "Sample text for the prototype. Swap this for real article copy from your CMS or MDX files when the content is ready.";
const P = (slug: string, title: string, cat: string, date: string, hue: number, extra: Partial<Post> = {}): Post =>
  ({ slug, title, cat, date, hue, excerpt: ex, ...extra });

const hx = "Sed ut pervspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperia must, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae...";

export const posts: Post[] = [
  P("plaid-launch-run", "Inside a sub-two-second launch: what the Plaid feels like", "Auto News", "Nov 28, 2026", 355, { video: true }),
  P("charging-network-growth", "Supercharger sites keep multiplying along major highways", "Auto News", "Nov 26, 2026", 210),
  P("over-the-air-update", "An over-the-air update that quietly changes how the car drives", "Auto News", "Nov 24, 2026", 265),
  P("winter-range", "Winter range explained: why the number drops and how to fight it", "Auto News", "Nov 21, 2026", 190, { video: true }),
  P("used-model-3", "Used Model 3 prices: where the bargains are hiding", "Car Deals", "Nov 19, 2026", 30),
  P("lease-vs-buy", "Lease or buy? A plain look at the maths", "Car Deals", "Nov 15, 2026", 140),
  P("first-roadster", "The original Roadster, and why early owners still love it", "Classic Cars", "Nov 10, 2026", 45),
  P("ev-conversions", "Classic shells, electric hearts: the conversion scene", "Classic Cars", "Nov 6, 2026", 320, { video: true }),
  P("drag-strip-showdown", "Drag strip showdown: electric muscle against old-school V8s", "Racing", "Nov 27, 2026", 5, { sub: "Drag", video: true }),
  P("track-day-lessons", "Track day lessons: keeping an EV cool lap after lap", "Racing", "Nov 22, 2026", 225, { sub: "Track", video: true }),
  P("endurance-run", "Endurance run: 24 hours, one battery strategy", "Racing", "Nov 12, 2026", 160, { sub: "Endurance" }),
  P("quarter-mile-record", "Quarter-mile record attempt falls just short", "Racing", "Nov 8, 2026", 15, { sub: "Drag" }),
  P("review-model-s", "Model S review: still the benchmark for quiet speed", "Review", "Nov 20, 2026", 340, { sub: "Model S", score: 9.0 }),
  P("review-model-3", "Model 3 review: the sensible one that is secretly quick", "Review", "Nov 18, 2026", 200, { sub: "Model 3", score: 8.6 }),
  P("review-model-x", "Model X review: falcon doors, family duty", "Review", "Nov 16, 2026", 280, { sub: "Model X", score: 8.2 }),
  P("review-model-y", "Model Y review: the default choice for a reason", "Review", "Nov 14, 2026", 120, { sub: "Model Y", score: 8.8 }),
  P("review-model-3-performance", "Model 3 Performance review: sharper, firmer, still easy to live with", "Review", "Oct 30, 2026", 175, { sub: "Model 3", score: 8.4 }),
  P("review-model-y-long-range", "Model Y Long Range review: the family car that goes the distance", "Review", "Oct 28, 2026", 20, { sub: "Model Y", score: 8.5 }),
  P("review-cybertruck", "Cybertruck review: love it or leave it", "Review", "Nov 2, 2026", 60, { sub: "Cybertruck", score: 7.9 }),
  P("hill-climb-record", "Hill climb record: a quiet car, a loud crowd", "Racing", "Nov 1, 2026", 95, { sub: "Track" }),
  P("showcase-satin-chrome", "Showcase: a Model 3 in satin chrome that stops traffic", "Showcase", "Nov 25, 2026", 300),
  P("showcase-interior-retrim", "Showcase: a full interior retrim, stitch by stitch", "Showcase", "Nov 17, 2026", 15),
  P("showcase-wheel-gallery", "Showcase: the wheel designs owners are fitting this year", "Showcase", "Nov 9, 2026", 175),
  P("supercars-go-electric", "Super cars go electric: how the hypercar class is changing", "Super Cars", "Nov 23, 2026", 250),
  P("hypercar-showdown", "Hypercar showdown: electric torque versus engine drama", "Super Cars", "Nov 13, 2026", 345),
  P("supercar-cabin-tech", "Super car cabins are becoming screens first, dials second", "Super Cars", "Nov 4, 2026", 85),
];

// Featured story, the three cards under it, and the first slide / trending items shown in the demo
export const bigPost: Post & { author: string } =
  { slug: "lamborghini-ugr-402", title: "Lamborghini UGR fires up at the speed of 402 km/h", cat: "Racing", date: "Mar 23, 2017", hue: 50, author: "Paul Smith", excerpt: ex };

export const trioPosts: Post[] = [
  { slug: "bmw-interior-upgrade", title: "Car Interior Upgrade from BMW: Never been better", cat: "Car Deals", date: "Mar 22, 2017", hue: 220, excerpt: ex },
  { slug: "bentley-continental-gt-2018", title: "New Bentley Continental GT 2018 with its incredible interior", cat: "Showcase", date: "Mar 21, 2017", hue: 355, excerpt: ex },
  { slug: "form-is-temporary", title: "Form is temporary, yet class is forever", cat: "Classic Cars", date: "Mar 20, 2017", hue: 195, excerpt: ex },
];

export const laShow: Post =
  { slug: "la-auto-show-2017", title: "At Los Angeles Auto Show 2017: What to expect?", cat: "Videos", date: "Nov 15, 2017", hue: 235, excerpt: ex };
export const mercedesInterior: Post =
  { slug: "mercedes-new-interior-system", title: "Mercedes announced new car interior system", cat: "Auto News", date: "Nov 14, 2017", hue: 265, excerpt: ex };

export const trendingMore: Post[] = [
  { slug: "bmw-i8-2017-sold-out", title: "BMW i8 releases 2017 version, sold out in 2 days", cat: "Auto News", date: "Nov 12, 2017", hue: 210, excerpt: ex },
  { slug: "highspeed-driving-beware", title: "Highspeed Driving: Beware your surrounding", cat: "Auto News", date: "Nov 11, 2017", hue: 355, excerpt: ex },
  { slug: "rolls-royce-phantom-2018", title: "Rolls Royce Phantom 2018 \u2013 Interior\u2019s first look", cat: "Auto News", date: "Sep 30, 2017", hue: 30, excerpt: ex },
];

// Default view of the Auto News block (kept in this order; tabs still filter the main list)
const au = (slug: string, title: string, date: string, hue: number, excerpt = ex): Post =>
  ({ slug, title, date, hue, excerpt, cat: "Auto News", sub: "Audi", author: "Paul Smith" });
export const newsLead: Post[] = [
  au("free-cars-is-here", "Free cars is here, come and take them all home", "Jan 4, 2015", 300, "A boy of anguish now, he\u2019s a man of..."),
  au("blue-firelli-car", "Beautiful blue Firelli Car is about to smoke you", "Jan 6, 2015", 235, "Sed ut pervspiciatis unde omnis iste natus error sit..."),
  au("review-speedy-formula-1", "Let\u2019s Review this speedy Formula 1 car", "Jan 7, 2015", 5),
  au("high-speed-red-car", "High Speed Red car looks nice, wanna drive?", "Jan 6, 2015", 350),
  au("car-or-the-girl", "Who would you choose? The car or the girl?", "Jan 5, 2015", 25),
  au("brown-car-from-the-future", "This Brown car seems like a car from the future!", "Jan 6, 2015", 40),
];

// Videos block, in grid order: big centre story, then left-top, left-bottom, right-top, right-bottom
const vd = (p: Post, extra: Partial<Post> = {}): Post => ({ ...p, ...extra });
const byTitle = (t: string) => newsLead.find((x) => x.title === t)!;
export const videoLead: Post[] = [
  vd(byTitle("Who would you choose? The car or the girl?")),
  vd(byTitle("This Brown car seems like a car from the future!")),
  vd(byTitle("High Speed Red car looks nice, wanna drive?"), { video: true }),
  vd(trendingMore[0], { video: true, author: "Paul Smith" }),
  vd(byTitle("Beautiful blue Firelli Car is about to smoke you")),
];

// Review block, in layout order: big centre story, two on the left, then the four-item list
const rvx = "A boy of anguish now, he's a man of soul, traded in his misery for the lonely life of the road. The years were cruel to him...";
const rv = (slug: string, title: string, sub: string, date: string, score: number, hue: number): Post =>
  ({ slug, title, cat: "Review", sub, brand: sub, date, score, hue, author: "Paul Smith", excerpt: rvx });
const rl = (slug: string, title: string, cat: string, brand: string, date: string, hue: number): Post =>
  ({ slug, title, cat, brand, date, hue, author: "Paul Smith", excerpt: rvx });
export const reviewLead: Post[] = [
  rv("lamborghini-aventador-review", "Lamborghini Aventador review: the magnificent beauty", "Lamborghini", "Jan 8, 2017", 8.7, 55),
  rv("ferrari-laferrari-limited", "Ferrari LaFerrari limited edition: Strong, bold and powerful", "Ferrari", "Jan 2, 2017", 8.3, 25),
  rv("audi-r8-spyder-2017", "Audi R8 Spyder 2017 is the best choice for urban driving", "Audi", "Jan 1, 2017", 8.0, 355),
  rl("bmw-i8-blue-chrome", "BMW i8 Blue Chrome \u2013 The powerful shiny pearl", "BMW", "BMW", "Jan 7, 2017", 255),
  rl("ford-ecosport-families", "Ford EcoSport suits best for families and vacation", "Car Deals", "Ford", "Jan 5, 2017", 28),
  rl("mercedes-amg-gt-c-roadster", "Mercedes-AMG GT C-Roadster \u2013 Classy yet innovative", "Car Deals", "Mercedes", "Jan 4, 2017", 215),
  rl("honda-civic-balanced-choice", "Honda Civic \u2013 Balanced choice at affordable price", "Auto News", "Honda", "Jan 3, 2017", 230),
];

// "Recently News" feed, first page (6 stories)
const sedEx = "Sed ut pervspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperia must, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae...";
const loremEx = "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry\u2019s standard dummy text mit ever since the 1500s, when an unknown...";
const jaguarEx = "A boy of anguish now, he's a man of soul, traded in his misery for the lonely life of the road. The years were cruel to him no, he...";
export const feedLead: Post[] = [
  { ...laShow, excerpt: sedEx },
  { ...mercedesInterior, excerpt: sedEx },
  { ...trendingMore[0], excerpt: loremEx },
  { ...trendingMore[1], excerpt: sedEx },
  { ...trendingMore[2], excerpt: sedEx },
  { slug: "jaguar-xkss-reborn", title: "Jaguar XKSS reborn \u2013 the Bold Beauty of an oldschool super car", cat: "Auto News", date: "Sep 29, 2017", hue: 240, excerpt: jaguarEx },
];

// Racing block, in grid order: big left story, then two top and two bottom
const rc = (slug: string, title: string, cat: string, brand: string, date: string, hue: number, extra: Partial<Post> = {}): Post =>
  ({ slug, title, cat, brand, date, hue, excerpt: ex, ...extra });
export const racingLead: Post[] = [
  rc("neuville-dominates", "Neuville dominates as rivals falter", "Auto News", "Rallying", "May 28, 2017", 225),
  rc("x-raid-mini-buggy", "X-raid reveals new buggy Mini for 2018 Dakar Rally", "Auto News", "Rallying", "May 28, 2017", 20),
  rc("schumacher-f2001-sold", "Michael Schumacher\u2019s F2001 Ferrari sold for $7m", "Car Deals", "F1", "May 28, 2017", 5),
  rc("race-rewind-homestead", "Race Rewind: Homestead \u2013 Miami 2017", "Auto News", "NASCAR", "May 28, 2017", 150),
  { ...bigPost, video: true, duration: "03:02" },
];

const zenvo: Post = { slug: "zenvo-st1-first-delivery", title: "Zenvo ST1 world\u2019s first delivery proves incredible performance", cat: "Auto News", date: "Sep 19, 2017", hue: 25, author: "Paul Smith", excerpt: sedEx, image: "/images/orange-girl-big.jpg" };

// Sidebar "Popular posts": three slides, then four list items
export const popularLead: Post[] = [
  { slug: "bmw-vision-next-100", title: "BMW Vision Next 100 \u2013 interior Exterior and Drive", cat: "Auto News", date: "Jan 27, 2017", hue: 30, excerpt: ex },
  trioPosts.find((x) => x.slug === "bentley-continental-gt-2018")!, zenvo,
  trendingMore[2], trioPosts[0], reviewLead[0], reviewLead[3],
];

// Hero slider: slide order follows the demo (dot 1 = newest). The right-hand list shows them in reverse.
export const heroPosts: (Post & { author: string })[] = [
  { ...laShow, excerpt: sedEx, author: "Paul Smith" },
  { ...mercedesInterior, excerpt: sedEx, author: "Paul Smith" },
  { ...trendingMore[0], excerpt: loremEx, author: "Paul Smith" },
  { ...trendingMore[1], excerpt: sedEx, author: "Paul Smith" },
];

// Right-hand feature slider (slides 1-3 as shown in the demo; slide 4 not captured)
export const featSlides: Post[] = [laShow, reviewLead[2], newsLead[1], newsLead[3]];

// Auto News block tabs
const sedShort = "Sed ut pervspiciatis unde omnis iste natus error sit...";
const nt = (slug: string, title: string, cat: string, date: string, hue: number, excerpt = sedShort, extra: Partial<Post> = {}): Post =>
  ({ slug, title, cat, date, hue, excerpt, author: "Paul Smith", ...extra });
const hyundai = nt("hyundai-grand-i10-fee", "Hyundai covers cars registration fee for Grand i10 buyers", "Car Deals", "Sep 23, 2017", 200, "I explained hastily that I had to leave my...");
const ford = { ...reviewLead[4], excerpt: "Frequent fliers use professional bookers and new online services...", image: "/images/p4-ford-ecosport.jpg" };
const koenigsegg = nt("koenigsegg-agera-284", "Koenigsegg Agera hit 284 MPH \u2013 World Record attempt", "Auto News", "Sep 29, 2017", 5);
const jaguar = feedLead[5];
export const newsTabs: Record<string, Post[]> = {
  "Auto News": [
    { ...mercedesInterior, excerpt: sedShort, author: "Paul Smith" }, { ...trendingMore[2], excerpt: sedShort, author: "Paul Smith" },
    trendingMore[0], jaguar, trendingMore[1], koenigsegg,
  ],
  "Car Deals": [
    { ...hyundai, sub: "Auto" }, ford,
    { ...racingLead[2] }, reviewLead[5], trioPosts[0],
  ],
  "Classic Cars": [
    { ...trendingMore[2], excerpt: sedShort, author: "Paul Smith" },
    { ...trioPosts[2], excerpt: "So I have to behave and can't always be...", author: "Paul Smith" },
    jaguar, reviewLead[5],
  ],
  "Racing": [
    { ...racingLead[0], excerpt: sedShort }, { ...racingLead[2], excerpt: sedShort },
    racingLead[1], bigPost, racingLead[3], newsLead[2],
  ],
};

// Review tabs: the picked car is the lead, the rest stays the same Audi stories
const score = (p: Post, s: number): Post => ({ ...p, score: s });
export const reviewFiller: Post[] = [
  newsLead[4], score(newsLead[0], 8.3),
  newsLead[2], newsLead[1], newsLead[3], newsLead[5],
];
export const reviewScores: Record<string, number> = { BMW: 8.0, Ford: 7.3, Honda: 6.7 };

// Racing tabs
const withDur = (p: Post, d: string): Post => ({ ...p, video: true, duration: d });
export const racingTabs: Record<string, Post[]> = {
  F1: [racingLead[2], withDur(newsLead[2], "02:50"), withDur(newsLead[3], "12:25"), newsLead[1], newsLead[5]],
  Rallying: [racingLead[0], racingLead[1], newsLead[1], withDur(newsLead[2], "02:50"), withDur(newsLead[3], "12:25")],
  NASCAR: [racingLead[3]],
};

// "Recently News" feed, page 2 (as in the demo)
const hyundaiEx = "I explained hastily that I had to leave my home, and so secured the dog cart. At the time it did not seem to me nearly so urgent";
export const feedPage2: Post[] = [
  { ...koenigsegg, excerpt: jaguarEx, image: "/images/koenigsegg-agera.jpg" },
  { ...hyundai, cat: "Auto News", excerpt: hyundaiEx, image: "/images/hyundai-key.jpg" },
  zenvo,
  { ...racingLead[0], excerpt: sedEx, image: "/images/hyundai-i20.jpg" },
  { ...racingLead[1], excerpt: sedEx, image: "/images/mini-buggy.jpg" },
  { ...racingLead[3], excerpt: sedEx, image: "/images/nascar.jpg" },
];

// "Recently News" feed, page 3 (as in the demo)
const harpEx = "In very many cases, circumstances require that the harpooneer";
const formEx = "So I have to behave and can't always be charming and light.";
export const feedPage3: Post[] = [
  { ...racingLead[2], excerpt: sedEx, image: "/images/p3-f1-schumacher.jpg" },
  { ...bigPost, cat: "Racing", excerpt: hyundaiEx, image: "/images/lambo-ugr.jpg" },
  { ...trioPosts[0], excerpt: sedEx, image: "/images/p3-bmw-interior.jpg" },
  { ...trioPosts[1], excerpt: harpEx, image: "/images/p3-bentley-interior.jpg" },
  { ...trioPosts[2], excerpt: formEx, image: "/images/p3-chevy-classic.jpg" },
  { ...popularLead[0], excerpt: sedEx, image: "/images/p3-brown-vision.jpg" },
];

// "Recently News" feed, page 4 (as in the demo)
const withImg = (p: Post, image: string, excerpt: string): Post => ({ ...p, image, excerpt });
const fliersEx = "Frequent fliers use professional bookers and new online services to find award seats and redeem miles as airlines make it tougher";
export const feedPage4: Post[] = [
  withImg(reviewLead[0], "/images/p4-lamborghini-aventador.jpg", jaguarEx),
  withImg(reviewLead[3], "/images/p4-bmw-i8-chrome.jpg", jaguarEx),
  withImg(reviewLead[4], "/images/p4-ford-ecosport.jpg", fliersEx),
  withImg(reviewLead[5], "/images/p4-mercedes-amg.jpg", sedEx),
  withImg(reviewLead[6], "/images/p4-honda-civic.jpg", jaguarEx),
  withImg(reviewLead[1], "/images/p4-laferrari.jpg", jaguarEx),
];

// "Recently News" feed, page 5 (as in the demo)
export const feedPage5: Post[] = [
  withImg(reviewLead[2], "/images/p5-audi-r8.jpg", jaguarEx),
  withImg(newsLead[2], "/images/p5-f1-ferrari.jpg", jaguarEx),
  withImg(newsLead[1], "/images/p5-blue-ferrari.jpg", sedEx),
  withImg(newsLead[3], "/images/p5-alfa-red.jpg", sedEx),
  withImg(newsLead[5], "/images/p5-brown-vision.jpg", sedEx),
  withImg(newsLead[4], "/images/p5-orange-girl.jpg", jaguarEx),
];

export const allPosts: Post[] = [
  ...teslaPosts, ...posts, bigPost, ...trioPosts, laShow, mercedesInterior, ...trendingMore, ...newsLead, ...reviewLead,
  ...feedLead, ...racingLead, popularLead[0], hyundai, koenigsegg, zenvo, ...reviewFiller,
];

// Pictures from the demo (public/images), matched by story
const IMG: Record<string, string> = {
  "la-auto-show-2017": "la-ferrari", "mercedes-new-interior-system": "mercedes-interior", "bmw-i8-2017-sold-out": "bmw-i8",
  "highspeed-driving-beware": "alfa-red", "rolls-royce-phantom-2018": "rolls-interior", "jaguar-xkss-reborn": "jaguar-xkss",
  "bmw-interior-upgrade": "art-bmw-interior-hero", "bentley-continental-gt-2018": "p3-bentley-interior", "form-is-temporary": "art-chevy-hero",
  "free-cars-is-here": "mercedes-grille", "blue-firelli-car": "la-ferrari", "review-speedy-formula-1": "art-schumacher-hero",
  "high-speed-red-car": "alfa-red", "car-or-the-girl": "orange-girl-big", "brown-car-from-the-future": "p3-brown-vision",
  "lamborghini-ugr-402": "lambo-ugr", "lamborghini-aventador-review": "lambo-yellow", "ferrari-laferrari-limited": "laferrari",
  "audi-r8-spyder-2017": "audi-r8", "bmw-i8-blue-chrome": "p4-bmw-i8-chrome", "ford-ecosport-families": "p4-ford-ecosport",
  "mercedes-amg-gt-c-roadster": "p4-mercedes-amg", "honda-civic-balanced-choice": "p4-honda-civic", "neuville-dominates": "art-neuville-hero",
  "x-raid-mini-buggy": "art-xraid-hero", "schumacher-f2001-sold": "art-schumacher-hero", "race-rewind-homestead": "nascar",
  "bmw-vision-next-100": "p3-brown-vision", "koenigsegg-agera-284": "koenigsegg-agera", "hyundai-grand-i10-fee": "hyundai-key",
};
Object.assign(IMG, extraImages, templateFixes, Object.fromEntries(Object.entries(stories).map(([k, v]) => [k, v.img])));
const SQ: Record<string, string> = {
  "car-or-the-girl": "orange-girl-small", "zenvo-st1-first-delivery": "orange-girl-small",
  "bmw-vision-next-100": "brown-vision-small", "brown-car-from-the-future": "brown-vision-small",
  "highspeed-driving-beware": "alfa-sq", "high-speed-red-car": "alfa-sq",
  "schumacher-f2001-sold": "f1-red-small", "review-speedy-formula-1": "art-schumacher-hero",
  "rolls-royce-phantom-2018": "rolls-sq", "bmw-interior-upgrade": "bmw-interior-sq",
  "lamborghini-aventador-review": "lambo-sq", "bmw-i8-blue-chrome": "p4-bmw-i8-chrome",
  "ford-ecosport-families": "p4-ford-ecosport", "honda-civic-balanced-choice": "p4-honda-civic",
  "mercedes-amg-gt-c-roadster": "p4-mercedes-amg",
};
const lists: Post[][] = [
  allPosts, feedPage2, heroPosts, featSlides, popularLead, videoLead,
  ...Object.values(newsTabs), ...Object.values(racingTabs),
];
lists.forEach((l) => l.forEach((p) => {
  const f = IMG[p.slug]; if (f) p.image = `/images/${f}.jpg`;
  const q = SQ[p.slug]; if (q) p.thumb = `/images/${q}.jpg`;
}));
reviewLead.forEach((p) => { const b = p.brand && reviewScores[p.brand]; if (b) p.score = b; });

// "Review" tab of the Auto News block (More > Review), as on the template:
// Aventador + AMG GT C big, then BMW i8 Blue Chrome, Honda Civic, Ford EcoSport, Ferrari LaFerrari in the list
const reviewTabBig = (p: Post, image: string, excerpt: string): Post => ({ ...p, image, thumb: undefined, excerpt, author: "Paul Smith" });
const reviewTabList = (p: Post, thumb: string): Post => ({ ...p, thumb, author: "Paul Smith" });
newsTabs["Review"] = [
  reviewTabBig(reviewLead[0], "/images/p4-lamborghini-aventador.jpg", "A boy of anguish now, he\u2019s a man of\u2026"),
  reviewTabBig(reviewLead[5], "/images/p4-mercedes-amg.jpg", "Sed ut pervspiciatis unde omnis iste natus error sit\u2026"),
  reviewTabList(reviewLead[3], "/images/bmw-chrome.jpg"),
  reviewTabList(reviewLead[6], "/images/honda-small.jpg"),
  reviewTabList(reviewLead[4], "/images/ford-ecosport.jpg"),
  reviewTabList(reviewLead[1], "/images/laferrari.jpg"),
];

// "More" menu tabs of the Auto News block, with the template's pictures.
// Showcase follows the demo: Lamborghini UGR + Bentley Continental GT big, BMW interior + Form is temporary in the list.
const bigTab = (p: Post, image: string, excerpt: string, cat?: string): Post =>
  ({ ...p, image, thumb: undefined, excerpt, author: "Paul Smith", ...(cat ? { cat } : {}) });
const listTab = (p: Post, thumb: string): Post => ({ ...p, thumb, author: "Paul Smith" });

newsTabs["Showcase"] = [
  bigTab(bigPost, "/images/lambo-ugr.jpg", "I explained hastily that I had to leave my..."),
  bigTab(trioPosts[1], "/images/bentley-interior.jpg", "In very many cases, circumstances require that the harpooneer"),
  listTab(trioPosts[0], "/images/bmw-interior-sq.jpg"),
  listTab(trioPosts[2], "/images/chevy-classic.jpg"),
];

newsTabs["Super Cars"] = [
  bigTab(trendingMore[2], "/images/rolls-interior.jpg", "Sed ut pervspiciatis unde omnis iste natus error sit..."),
  bigTab(trioPosts[1], "/images/bentley-interior.jpg", "In very many cases, circumstances require that the harpooneer"),
  listTab(koenigsegg, "/images/koenigsegg-agera.jpg"),
  listTab(reviewLead[0], "/images/lambo-sq.jpg"),
  listTab(racingLead[2], "/images/f1-red-small.jpg"),
  listTab(reviewLead[3], "/images/bmw-chrome.jpg"),
];

// Videos tab as on the template: LA Auto Show + Race Rewind big, then BMW i8, BMW Vision, Highspeed Driving, Rolls Royce in the list
const rewindPost: Post = { slug: "race-rewind-homestead", title: "Race Rewind: Homestead \u2013 Miami 2017", cat: "Auto News", date: "May 28, 2017", hue: 120, excerpt: ex };
const visionPost = trendingMore.concat(reviewLead, racingLead, newsLead).find((x) => x.slug === "bmw-vision-next-100") ?? { slug: "bmw-vision-next-100", title: "BMW Vision Next 100 \u2013 interior Exterior and Drive", cat: "Auto News", date: "Jan 27, 2017", hue: 30, excerpt: ex };
newsTabs["Videos"] = [
  bigTab({ ...laShow, sub: "Videos" }, "/images/la-ferrari.jpg", "Sed ut pervspiciatis unde omnis iste natus error sit..."),
  bigTab({ ...rewindPost, sub: "Auto" }, "/images/nascar.jpg", "Sed ut pervspiciatis unde omnis iste natus error sit..."),
  listTab(trendingMore[0], "/images/bmw-i8.jpg"),
  listTab(visionPost, "/images/brown-vision-small.jpg"),
  listTab(trendingMore[1], "/images/alfa-sq.jpg"),
  listTab(trendingMore[2], "/images/rolls-sq.jpg"),
];


// ---- New category tree ----
// 1) Old demo stories move into the closest new category (their labels on cards change too).
const everything: Post[] = [
  ...allPosts, ...posts, ...feedPage2, ...heroPosts, ...featSlides, ...popularLead, ...videoLead, ...reviewFiller,
  ...newsLead, ...reviewLead, ...feedLead, ...racingLead, ...trendingMore, ...trioPosts, bigPost, laShow, mercedesInterior,
  ...Object.values(newsTabs).flat(), ...Object.values(racingTabs).flat(),
];
const starter = new Set(teslaPosts.map((x) => x.slug));
new Set(everything).forEach((p) => {
  p.cat = topicOf(p.slug, p.cat);
  if (!starter.has(p.slug) && !SLUG_TOPIC[p.slug]) p.demo = true; // template filler: stays on the homepage, not in category pages
  if (p.sub && ((LEGACY_CATEGORIES as readonly string[]).includes(p.sub) || p.sub === "Auto")) p.sub = undefined;
});

// 2) The homepage news block: one tab per main category, filled with its newest stories.
const byDate = (a: Post, b: Post) => Date.parse(b.date) - Date.parse(a.date);
Object.keys(newsTabs).forEach((k) => delete newsTabs[k]);
CATEGORY_TREE.forEach((par) => {
  newsTabs[par.name] = teslaPosts.filter((p) => parentOf(p.cat)?.name === par.name).sort(byDate).slice(0, 6);
});
export const latestTesla: Post[] = [...teslaPosts].sort(byDate).slice(0, 6);
