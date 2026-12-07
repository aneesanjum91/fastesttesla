// Full article pages. Body text is a list of blocks so the layout stays the same for every story.
// Inline markup inside text: **bold** and [link text](https://...)
import { allPosts as _allPosts } from "./posts";
import { stories as _demoStories } from "./more-stories";
import { teslaStories as _teslaStories } from "./tesla-posts";
import { parentOf as _parentOf } from "../lib/categories";
const _stories = { ..._demoStories, ..._teslaStories };

export type Block =
  | { t: "lead" | "p" | "h2" | "h3"; text: string }
  | { t: "quote"; text: string; by: string }
  | { t: "ol" | "ul"; items: string[] }
  | { t: "float"; src: string; alt: string; caption: string }
  | { t: "wide"; src: string; alt: string; caption: string }
  | { t: "newsletter"; title: string };

export type Teaser = { slug: string; title: string; cat: string; date: string; image?: string };

export type VideoItem = Teaser & { duration: string };

export type Article = {
  crumbs: [string, string][]; // trail between "Home" and the story title
  author: string; avatar: string; bio: string; comments: number;
  hero: string; heroAlt: string;
  body: Block[]; tags: string[];
  prev: Teaser; next: Teaser; related: Teaser[];
  commentList?: { name: string; avatar: string; date: string; text: string; up: number; down: number }[];
  // video stories open with a dark band: YouTube player + headline on the right + a strip of videos
  // layout: "band" = player left + headline right + strip (default); "center" = centred headline over a wide player;
  // "inline" = normal story page with the player in place of the lead picture
  // picture-gallery stories open with a dark band: title, byline, big picture with arrows and a thumbnail strip
  gallery?: { src: string; alt: string }[];
  video?: { id: string; provider?: "youtube" | "vimeo" | "spotify" | "soundcloud"; layout?: "band" | "center" | "inline"; box?: boolean; excerpt: string; items: VideoItem[] };
};

const lorem = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo cras nihl preadend pub orci.";

const demoBody: Block[] = [
  { t: "lead", text: "Sed ut pervspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperia must, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt exp licabo lolirta." },
  { t: "p", text: "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry\u2019s standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type special men book. Et harum quidem rerum facilis est et expedita distinctio nam libero tempore. The purpose of our entire life could be summed up into one accurate word \u2014 happiness." },
  { t: "h2", text: "This is a Headline Text" },
  { t: "p", text: "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt uts laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullama corper suscipit lobortis nisl ut aliquip ex ea commodo cras nihl preadend pub orci\u2026" },
  { t: "quote", text: "Cras nibh orci, molestie non orci et, porta blandit velit. Aenean auctor scele risque erat, at viverra ex. Suspendisse potenti. Praesent sed purus.", by: "Dravid Ferguson" },
  { t: "h2", text: "This is a Headline Text" },
  { t: "float", src: "/images/art-poster-portrait.jpg", alt: "Woman at a desk with a pen", caption: "Change the World with a Poster" },
  { t: "p", text: "Lorem ipsum dolor sit amet, [consectetuer adipiscing](#) elit, sed diam nonum my nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo cras nihl preadend pub." },
  { t: "h3", text: "01. Keep your focus on your life goals" },
  { t: "p", text: "Lorem ipsum dolor sit amet changela shut the fakedo elit, sed diam nomalit my nibh euismod tincidunt ut laoreet dolore magna aliquam erat ." },
  { t: "ol", items: ["Id element odio masula sactada", "Praesent eget felis ornare semper ex a.", "Morbi eu augue ut lorem iaculis pulvinar in ut lorem.", "Suspendisse et fermentum elit vai lan don dua"] },
  { t: "h3", text: "02. Remind yourself of good things" },
  { t: "p", text: "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullami mcorper suscipit lobortis nisl ut aliquip ex ea commodo cras nihl preadend pub orci. Adderall and flirting with bulimia in an attempt to whittle herself to represents progress released this campaign and were like Whoa look this plus size girl in our campaign from work to play with just the quick." },
  { t: "wide", src: "/images/art-desk-wide.jpg", alt: "Woman thinking with a pen at a desk", caption: "Photos by Khoapq for Mag2. Interview by Megan Cahn" },
  { t: "h3", text: "03. Stop taking yourself" },
  { t: "p", text: "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullacper" },
  { t: "ul", items: ["**Insulin:** Produced by the pancreas, insulin helps to regulate how it is used for energy.", "**Testosterone:** Produced in the ovaries and testes, testosterone is the primary male sex hormone", "**Cortisol:** Party Thundercats PBR Etsy. Flexitarian Williamsburg tote bag [iPhone American](#)"] },
  { t: "p", text: "Do you often find that you criticize yourself too much? We\u2019re humans and that means we will make a couple of mistakes every now and then. That doesn\u2019t mean you should spend time wishing you had done things diffet rently. Rather look at the fun side of it and make fun of yourself. Not taking yourself too seriously can help you fight stress and keep you." },
  { t: "newsletter", title: "Sign up to our newsletter!" },
  { t: "p", text: "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nost trud exerci tation ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo cras nihl preadend pub orci." },
  { t: "p", text: lorem.replace(/ orci\.$/, " orci. bulimia in an attempt.") },
];

export const articles: Record<string, Article> = {
  "bmw-interior-upgrade": {
    crumbs: [["News", "/#news"], ["Car Deals", "/#news"]],
    author: "Paul Smith", avatar: "/images/avatar-paul.jpg", comments: 0,
    bio: "Coffee is the single greatest consumable product. It\u2019s responsible for the success of countless professionals.",
    hero: "/images/art-bmw-interior-hero.jpg", heroAlt: "BMW steering wheel, instrument cluster and navigation screen",
    body: demoBody,
    tags: ["News", "Photo", "Politic", "Techology"],
    prev: { slug: "bentley-continental-gt-2018", title: "New Bentley Continental GT 2018 with its incredible interior", cat: "Showcase", date: "Mar 21, 2017" },
    next: { slug: "lamborghini-ugr-402", title: "Lamborghini UGR fires up at the speed of 402 km/h", cat: "Racing", date: "Mar 23, 2017" },
    related: [
      { slug: "hyundai-grand-i10-fee", title: "Hyundai covers cars registration fee for Grand i10 buyers", cat: "Auto News", date: "Sep 23, 2017", image: "/images/hyundai-key.jpg" },
      { slug: "schumacher-f2001-sold", title: "Michael Schumacher\u2019s F2001 Ferrari sold for $7m", cat: "Car Deals", date: "May 28, 2017", image: "/images/p3-f1-schumacher.jpg" },
      { slug: "lamborghini-ugr-402", title: "Lamborghini UGR fires up at the speed of 402 km/h", cat: "Racing", date: "Mar 23, 2017", image: "/images/lambo-ugr.jpg" },
    ],
  },

  "bentley-continental-gt-2018": {
    crumbs: [["News", "/#news"], ["Showcase", "/#news"]],
    author: "Paul Smith", avatar: "/images/avatar-paul.jpg", comments: 0,
    bio: "Coffee is the single greatest consumable product. It\u2019s responsible for the success of countless professionals.",
    hero: "", heroAlt: "",
    video: {
      id: "xj4gar5dKAU",
      excerpt: "In very many cases, circumstances require that the harpooneer",
      items: [
        { slug: "highspeed-driving-beware", title: "Highspeed Driving: Beware your surrounding", cat: "Auto News", date: "Nov 11, 2017", duration: "04:31", image: "/images/vs-alfa-red.jpg" },
        { slug: "rolls-royce-phantom-2018", title: "Rolls Royce Phantom 2018 \u2013 Interior\u2019s first look", cat: "Auto News", date: "Sep 30, 2017", duration: "18:07", image: "/images/vs-rolls-royce.jpg" },
        { slug: "koenigsegg-agera-284", title: "Koenigsegg Agera hit 284 MPH \u2013 World Record attempt", cat: "Auto News", date: "Sep 29, 2017", duration: "10:04", image: "/images/vs-koenigsegg.jpg" },
        { slug: "bmw-vision-next-100", title: "BMW Vision Next 100 \u2013 interior Exterior and Drive", cat: "Auto News", date: "Jan 27, 2017", duration: "06:47", image: "/images/vs-bmw-vision.jpg" },
        { slug: "honda-civic-balanced-choice", title: "Honda Civic \u2013 Balanced choice at affordable price", cat: "Auto News", date: "Jan 3, 2017", duration: "03:18", image: "/images/vs-honda-civic.jpg" },
      ],
    },
    body: demoBody,
    tags: ["Drink", "Famous", "Food", "Interview", "People"],
    prev: { slug: "form-is-temporary", title: "Form is temporary, yet class is forever", cat: "Classic Cars", date: "Mar 20, 2017" },
    next: { slug: "bmw-interior-upgrade", title: "Car Interior Upgrade from BMW: Never been better", cat: "Car Deals", date: "Mar 22, 2017" },
    related: [
      { slug: "rolls-royce-phantom-2018", title: "Rolls Royce Phantom 2018 \u2013 Interior\u2019s first look", cat: "Auto News", date: "Sep 30, 2017", image: "/images/rolls-interior.jpg" },
      { slug: "koenigsegg-agera-284", title: "Koenigsegg Agera hit 284 MPH \u2013 World Record attempt", cat: "Auto News", date: "Sep 29, 2017", image: "/images/koenigsegg-agera.jpg" },
      { slug: "schumacher-f2001-sold", title: "Michael Schumacher\u2019s F2001 Ferrari sold for $7m", cat: "Car Deals", date: "May 28, 2017", image: "/images/p3-f1-schumacher.jpg" },
    ],
  },

  "form-is-temporary": {
    crumbs: [["News", "/#news"], ["Classic Cars", "/#news"]],
    author: "Paul Smith", avatar: "/images/avatar-paul.jpg", comments: 0,
    bio: "Coffee is the single greatest consumable product. It\u2019s responsible for the success of countless professionals.",
    hero: "/images/art-chevy-hero.jpg", heroAlt: "Teal 1963 Chevrolet Impala parked next to a red pickup",
    body: demoBody,
    tags: ["Drink", "Famous", "Food", "Interview", "People"],
    prev: { slug: "bmw-vision-next-100", title: "BMW Vision Next 100 - interior Exterior and Drive", cat: "Auto News", date: "Jan 27, 2017" },
    next: { slug: "bentley-continental-gt-2018", title: "New Bentley Continental GT 2018 with its incredible interior", cat: "Showcase", date: "Mar 21, 2017" },
    related: [
      { slug: "rolls-royce-phantom-2018", title: "Rolls Royce Phantom 2018 \u2013 Interior\u2019s first look", cat: "Auto News", date: "Sep 30, 2017", image: "/images/rolls-interior.jpg" },
      { slug: "jaguar-xkss-reborn", title: "Jaguar XKSS reborn \u2013 the Bold Beauty of an oldschool super car", cat: "Auto News", date: "Sep 29, 2017", image: "/images/jaguar-xkss.jpg" },
      { slug: "lamborghini-ugr-402", title: "Lamborghini UGR fires up at the speed of 402 km/h", cat: "Racing", date: "Mar 23, 2017", image: "/images/lambo-ugr.jpg" },
    ],
  },
};

// ---- Video stories (player links supplied for each post) ----
const T = {
  bmw: { slug: "bmw-i8-2017-sold-out", title: "BMW i8 releases 2017 version, sold out in 2 days", cat: "Auto News", date: "Nov 12, 2017", image: "/images/bmw-i8.jpg" },
  rolls: { slug: "rolls-royce-phantom-2018", title: "Rolls Royce Phantom 2018 \u2013 Interior\u2019s first look", cat: "Auto News", date: "Sep 30, 2017", image: "/images/rolls-interior.jpg" },
  jaguar: { slug: "jaguar-xkss-reborn", title: "Jaguar XKSS reborn \u2013 the Bold Beauty of an oldschool super car", cat: "Auto News", date: "Sep 29, 2017", image: "/images/jaguar-xkss.jpg" },
  f1: { slug: "review-speedy-formula-1", title: "Let\u2019s Review this speedy Formula 1 car", cat: "Auto News", date: "Jan 7, 2015", image: "/images/f1-schumacher.jpg" },
  firelli: { slug: "blue-firelli-car", title: "Beautiful blue Firelli Car is about to smoke you", cat: "Auto News", date: "Jan 6, 2015", image: "/images/la-ferrari.jpg" },
  hs: { slug: "high-speed-red-car", title: "High Speed Red car looks nice, wanna drive?", cat: "Auto News", date: "Jan 6, 2015", image: "/images/alfa-red.jpg" },
  who: { slug: "car-or-the-girl", title: "Who would you choose? The car or the girl?", cat: "Auto News", date: "Jan 5, 2015", image: "/images/orange-girl-big.jpg" },
  hspeed: { slug: "highspeed-driving-beware", title: "Highspeed Driving: Beware your surrounding", cat: "Auto News", date: "Nov 11, 2017", image: "/images/alfa-red.jpg" },
  koen: { slug: "koenigsegg-agera-284", title: "Koenigsegg Agera hit 284 MPH \u2013 World Record attempt", cat: "Auto News", date: "Sep 29, 2017", image: "/images/koenigsegg-agera.jpg" },
  ford: { slug: "ford-ecosport-families", title: "Ford EcoSport suits best for families and vacation", cat: "Car Deals", date: "Jan 5, 2017", image: "/images/ford-ecosport.jpg" },
  amg: { slug: "mercedes-amg-gt-c-roadster", title: "Mercedes-AMG GT C-Roadster \u2013 Classy yet innovative", cat: "Car Deals", date: "Jan 4, 2017", image: "/images/mercedes-amg.jpg" },
  honda: { slug: "honda-civic-balanced-choice", title: "Honda Civic \u2013 Balanced choice at affordable price", cat: "Auto News", date: "Jan 3, 2017", image: "/images/honda-small.jpg" },
  lambo: { slug: "lamborghini-ugr-402", title: "Lamborghini UGR fires up at the speed of 402 km/h", cat: "Racing", date: "Mar 23, 2017", image: "/images/lambo-ugr.jpg" },
  rewind: { slug: "race-rewind-homestead", title: "Race Rewind: Homestead \u2013 Miami 2017", cat: "Auto News", date: "May 28, 2017", image: "/images/nascar.jpg" },
  neu: { slug: "neuville-dominates", title: "Neuville dominates as rivals falter", cat: "Auto News", date: "May 28, 2017", image: "/images/hyundai-i20.jpg" },
  schu: { slug: "schumacher-f2001-sold", title: "Michael Schumacher\u2019s F2001 Ferrari sold for $7m", cat: "Car Deals", date: "May 28, 2017", image: "/images/f1-schumacher.jpg" },
  xraid: { slug: "x-raid-mini-buggy", title: "X-raid reveals new buggy Mini for 2018 Dakar Rally", cat: "Auto News", date: "May 28, 2017", image: "/images/mini-buggy.jpg" },
  free: { slug: "free-cars-is-here", title: "Free cars is here, come and take them all home", cat: "Auto News", date: "Jan 4, 2015", image: "/images/mercedes-grille.jpg" },
} satisfies Record<string, Teaser>;
const ring = [T.bmw, T.rolls, T.jaguar, T.hspeed, T.koen, T.ford, T.amg, T.lambo, T.rewind, T.f1, T.firelli, T.hs, T.who, T.free];
const stripAll: VideoItem[] = (articles["bentley-continental-gt-2018"].video as NonNullable<Article["video"]>).items;
const vstory = (t: Teaser, crumbs: [string, string][], video: NonNullable<Article["video"]>): Article => {
  const i = ring.findIndex((x) => x.slug === t.slug);
  const at = (n: number) => ring[(i + n + ring.length) % ring.length];
  return {
    crumbs,
    author: "Paul Smith", avatar: "/images/avatar-paul.jpg", comments: 0,
    bio: "Coffee is the single greatest consumable product. It\u2019s responsible for the success of countless professionals.",
    hero: "", heroAlt: "",
    video, body: demoBody,
    tags: ["Beauty", "Deco", "Design", "Gallery", "House", "UI", "UX"],
    prev: at(-1), next: at(1), related: [at(2), at(3), at(4)],
  };
};
const dummy = "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry\u2019s standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. Lobortis, elit pellen tesque eget faucibus aliquam aenean metus socios consectetuer vel cho len bat do an.";
const boy = "A boy of anguish now, he\u2019s a man of soul, traded in his misery for the lonely life of the road. The years were cruel to him no, he won\u2019t let them go. Lays awake tryna\u2019 find the man inside, to pack his bags and escape this world. I\u2019ve never been so torn up, in all of my life, I should have seen this coming. I\u2019ve never felt so hopeless than I do tonight. I don\u2019t wanna do this anymore, I\u2019m moving on!";
const band = (id: string, excerpt: string): NonNullable<Article["video"]> => ({ id, layout: "band", excerpt, items: stripAll });
const news = (c: string): [string, string][] => [["News", "/#news"], [c, "/#news"]];

articles["brown-car-from-the-future"] = {
  crumbs: [["News", "/#news"], ["Review", "/#news"], ["Audi", "/#news"]],
  author: "Paul Smith", avatar: "/images/avatar-paul.jpg", comments: 0,
  bio: "Coffee is the single greatest consumable product. It\u2019s responsible for the success of countless professionals.",
  hero: "", heroAlt: "",
  gallery: [
    { src: "/images/brown-gallery-1.jpg", alt: "Hyundai i20 rally car ploughing through a muddy splash" },
    { src: "/images/mini-buggy.jpg", alt: "Red Mini buggy on a desert dune" },
    { src: "/images/rolls-interior.jpg", alt: "Orange leather car interior" },
    { src: "/images/orange-girl-big.jpg", alt: "Orange sports car on a motor show stand" },
    { src: "/images/bentley-interior.jpg", alt: "Red and white leather interior" },
    { src: "/images/art-bmw-interior-hero.jpg", alt: "Steering wheel, instrument cluster and navigation screen" },
  ],
  body: demoBody,
  tags: ["Video"],
  prev: { slug: "car-or-the-girl", title: "Who would you choose? The car or the girl?", cat: "Auto News", date: "Jan 5, 2015" },
  next: { slug: "high-speed-red-car", title: "High Speed Red car looks nice, wanna drive?", cat: "Auto News", date: "Jan 6, 2015" },
  related: [
    { slug: "neuville-dominates", title: "Neuville dominates as rivals falter", cat: "Auto News", date: "May 28, 2017", image: "/images/hyundai-i20.jpg" },
    { slug: "x-raid-mini-buggy", title: "X-raid reveals new buggy Mini for 2018 Dakar Rally", cat: "Auto News", date: "May 28, 2017", image: "/images/mini-buggy.jpg" },
    { slug: "race-rewind-homestead", title: "Race Rewind: Homestead \u2013 Miami 2017", cat: "Auto News", date: "May 28, 2017", image: "/images/nascar.jpg" },
  ],
};
articles["bmw-i8-2017-sold-out"] = vstory(T.bmw, news("Auto News"), band("oueYxZmB_ro", dummy));
articles["rolls-royce-phantom-2018"] = vstory(T.rolls, news("Auto News"), { id: "oueYxZmB_ro", layout: "center", excerpt: "", items: [] });
articles["jaguar-xkss-reborn"] = vstory(T.jaguar, news("Auto News"), { id: "3RLLqALZzno", layout: "center", excerpt: "", items: [] });
articles["review-speedy-formula-1"] = vstory(T.f1, [["News", "/#news"], ["Review", "/#news"], ["Audi", "/#news"]], band("MXCYu_ROyhk", boy));
articles["blue-firelli-car"] = vstory(T.firelli, [["News", "/#news"], ["Review", "/#news"], ["Audi", "/#news"]], { id: "https://soundcloud.com/postmalone/rockstar-feat-21-savage", provider: "soundcloud", layout: "inline", box: true, excerpt: "", items: [] });
articles["high-speed-red-car"] = vstory(T.hs, [["News", "/#news"], ["Review", "/#news"], ["Audi", "/#news"]], { id: "17150524", provider: "vimeo", layout: "center", excerpt: "", items: [] });
articles["car-or-the-girl"] = vstory(T.who, [["News", "/#news"], ["Review", "/#news"], ["Audi", "/#news"]], { id: "5n6KR28MQyC9jzSSUEwptL", provider: "spotify", layout: "inline", box: true, excerpt: "", items: [] });
articles["free-cars-is-here"] = vstory(T.free, [["News", "/#news"], ["Review", "/#news"], ["Audi", "/#news"]], band("C_E3bSFi8lI", boy));
articles["highspeed-driving-beware"] = vstory(T.hspeed, news("Auto News"), band("MXCYu_ROyhk", dummy));
articles["koenigsegg-agera-284"] = vstory(T.koen, news("Auto News"), { id: "zVRVh45aW60", layout: "center", excerpt: "", items: [] });
articles["ford-ecosport-families"] = vstory(T.ford, news("Car Deals"), band("sDNXPbQOgLw", dummy));
articles["mercedes-amg-gt-c-roadster"] = {
  ...vstory(T.amg, news("Car Deals"), band("nLl0z0YC6hk", dummy)),
  prev: T.honda, next: T.ford, related: [T.rolls, T.jaguar, T.koen],
};

// Racing tab: two video stories, three picture stories
articles["lamborghini-ugr-402"] = vstory(T.lambo, news("Racing"), band("tfbXK20tJnU", dummy));
articles["race-rewind-homestead"] = vstory(T.rewind, news("Racing"), band("yerTSDJtJmM", dummy));
const pic = (t: Teaser, crumb: string, hero: string, heroAlt: string, prev: Teaser, next: Teaser, related: Teaser[]): Article => ({
  ...articles["form-is-temporary"], crumbs: news(crumb), hero, heroAlt, prev, next, related,
});
articles["neuville-dominates"] = pic(T.neu, "Racing", "/images/art-neuville-hero.jpg", "Hyundai i20 WRC rally car splashing through a muddy water crossing", T.rewind, T.schu, [T.lambo, T.xraid, T.rewind]);
articles["schumacher-f2001-sold"] = pic(T.schu, "Racing", "/images/art-schumacher-hero.jpg", "Red Ferrari F2001 Formula 1 car taking a corner", T.neu, T.xraid, [T.lambo, T.rewind, T.neu]);
articles["x-raid-mini-buggy"] = pic(T.xraid, "Racing", "/images/art-xraid-hero.jpg", "Red and white Mini buggy on a desert dune", T.schu, T.lambo, [T.neu, T.schu, T.rewind]);

// Mercedes interior story: picture article with the cream-leather hero
articles["mercedes-new-interior-system"] = pic(
  { slug: "mercedes-new-interior-system", title: "Mercedes announced new car interior system", cat: "Auto News", date: "Nov 14, 2017", image: "/images/mercedes-interior.jpg" },
  "Auto News", "/images/art-mercedes-hero.jpg", "Cream leather interior of a Mercedes S-Class cabriolet with wood and chrome trim",
  T.bmw, T.rolls, [T.rolls, T.jaguar, T.koen],
);

// Rolls Royce page: tags, prev/next and related articles as on the template
articles["rolls-royce-phantom-2018"] = {
  ...articles["rolls-royce-phantom-2018"],
  tags: ["Drink", "Famous", "Food", "Interview", "People"],
  prev: T.jaguar, next: T.hspeed,
  related: [
    { slug: "mercedes-new-interior-system", title: "Mercedes announced new car interior system", cat: "Auto News", date: "Nov 14, 2017", image: "/images/mercedes-interior.jpg" },
    T.bmw, T.hspeed,
  ],
};

// Template-matched neighbours, tags and related (read from the template recordings)
const mercT: Teaser = { slug: "mercedes-new-interior-system", title: "Mercedes announced new car interior system", cat: "Auto News", date: "Nov 14, 2017", image: "/images/mercedes-interior.jpg" };
const laT: Teaser = { slug: "la-auto-show-2017", title: "At Los Angeles Auto Show 2017: What to expect?", cat: "Videos", date: "Nov 15, 2017", image: "/images/la-ferrari.jpg" };
const fit = (slug: string, o: Partial<Article>) => { articles[slug] = { ...articles[slug], ...o }; };

fit("bmw-i8-2017-sold-out", { tags: ["Video"], prev: T.hspeed, next: mercT, related: [laT, mercT, T.hspeed] });

const zenvoT: Teaser = { slug: "zenvo-st1-first-delivery", title: "Zenvo ST1 world\u2019s first delivery proves incredible performance", cat: "Auto News", date: "Sep 19, 2017", image: "/images/orange-girl-small.jpg" };
const hyundaiT: Teaser = { slug: "hyundai-grand-i10-fee", title: "Hyundai covers cars registration fee for Grand i10 buyers", cat: "Auto News", date: "Sep 23, 2017", image: "/images/hyundai-key.jpg" };
const bmwIntT: Teaser = { slug: "bmw-interior-upgrade", title: "Car Interior Upgrade from BMW: Never been better", cat: "Car Deals", date: "Mar 22, 2017", image: "/images/bmw-interior.jpg" };
const chromeT: Teaser = { slug: "bmw-i8-blue-chrome", title: "BMW i8 Blue Chrome \u2013 The powerful shiny pearl", cat: "BMW", date: "Jan 7, 2017", image: "/images/bmw-chrome.jpg" };
const bentleyT: Teaser = { slug: "bentley-continental-gt-2018", title: "New Bentley Continental GT 2018 with its incredible interior", cat: "Showcase", date: "Mar 21, 2017", image: "/images/bentley-interior.jpg" };
const audiT: Teaser = { slug: "audi-r8-spyder-2017", title: "Audi R8 Spyder 2017 is the best choice for urban driving", cat: "Audi", date: "Jan 1, 2017", image: "/images/audi-r8.jpg" };
const stdRel = [mercT, T.bmw, T.hspeed];

// Hyundai story had no page of its own: picture article like the template
articles["hyundai-grand-i10-fee"] = pic(hyundaiT, "Auto News", "/images/hyundai-key.jpg", "Hand holding a car key", zenvoT, T.koen, stdRel);
articles["hyundai-grand-i10-fee"].tags = ["News", "Photo", "Sport", "Techology"];

fit("koenigsegg-agera-284", { prev: hyundaiT, next: T.jaguar, related: stdRel });
fit("ford-ecosport-families", { prev: T.amg, next: chromeT, related: [hyundaiT, T.schu, bmwIntT] });
fit("schumacher-f2001-sold", { prev: T.lambo, next: T.rewind, related: [T.rolls, T.koen, hyundaiT] });
fit("bmw-interior-upgrade", { prev: bentleyT, next: T.lambo, related: [hyundaiT, T.schu, T.lambo] });
fit("lamborghini-ugr-402", { prev: bmwIntT, next: T.schu, related: [T.neu, T.xraid, T.rewind] });
fit("review-speedy-formula-1", { prev: T.firelli, next: audiT, related: [T.neu, T.xraid, T.rewind] });
fit("neuville-dominates", { prev: T.xraid, next: zenvoT, related: stdRel });
fit("x-raid-mini-buggy", { prev: T.rewind, next: T.neu, related: stdRel });
fit("jaguar-xkss-reborn", { related: stdRel, tags: ["News", "Photo", "Politic", "Techology"], prev: T.koen, next: T.rolls });

// Highspeed Driving page, read from the template: intro text, strip (without itself, with Bentley), tags, links
const hsStrip: VideoItem[] = [
  stripAll.find((x) => x.slug === "rolls-royce-phantom-2018")!,
  stripAll.find((x) => x.slug === "koenigsegg-agera-284")!,
  { slug: "bentley-continental-gt-2018", title: "New Bentley Continental GT 2018 with its incredible interior", cat: "Showcase", date: "Mar 21, 2017", duration: "06:16", image: "/images/vs-bentley.jpg" },
  stripAll.find((x) => x.slug === "bmw-vision-next-100")!,
  stripAll.find((x) => x.slug === "honda-civic-balanced-choice")!,
];
fit("highspeed-driving-beware", {
  video: { id: "MXCYu_ROyhk", layout: "band", excerpt: "Sed ut pervspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam must, eaque ipsa quae...", items: hsStrip },
  tags: ["Famous", "Interview", "Med", "People"],
  prev: T.rolls, next: T.bmw, related: [laT, mercT, T.bmw],
});

// Video strip used on every band page: the same six stories, each page leaving out itself (as on the template)
const stripItem = (slug: string) => stripAll.find((x) => x.slug === slug)!;
const bentleyItem: VideoItem = { slug: "bentley-continental-gt-2018", title: "New Bentley Continental GT 2018 with its incredible interior", cat: "Showcase", date: "Mar 21, 2017", duration: "06:16", image: "/images/vs-bentley.jpg" };
const masterStrip: VideoItem[] = [
  stripItem("highspeed-driving-beware"), stripItem("rolls-royce-phantom-2018"), stripItem("koenigsegg-agera-284"),
  bentleyItem, stripItem("bmw-vision-next-100"), stripItem("honda-civic-balanced-choice"),
];
const stripFor = (slug: string) => masterStrip.filter((x) => x.slug !== slug);

// The five stories in the strip each play their own video
const bmwVisT: Teaser = { slug: "bmw-vision-next-100", title: "BMW Vision Next 100 \u2013 interior Exterior and Drive", cat: "Auto News", date: "Jan 27, 2017", image: "/images/vs-bmw-vision.jpg" };
const bandVideo = (id: string, slug: string, excerpt: string): NonNullable<Article["video"]> => ({ id, layout: "band", excerpt, items: stripFor(slug) });

fit("highspeed-driving-beware", { video: bandVideo("MXCYu_ROyhk", "highspeed-driving-beware", articles["highspeed-driving-beware"].video!.excerpt) });
fit("koenigsegg-agera-284", { video: bandVideo("zVRVh45aW60", "koenigsegg-agera-284", boy) });

articles["bmw-vision-next-100"] = {
  ...vstory(bmwVisT, news("Auto News"), bandVideo("ztfVoGqW5VU", "bmw-vision-next-100", boy)),
  tags: ["Video"], prev: bentleyT, next: T.honda, related: stdRel,
};
articles["honda-civic-balanced-choice"] = {
  ...vstory(T.honda, news("Auto News"), bandVideo("_F_Gzhk-U70", "honda-civic-balanced-choice", boy)),
  tags: ["Video"], prev: bmwVisT, next: T.hspeed, related: stdRel,
};


// Review video stories read from the template recordings (Ford, Aventador, i8 Blue Chrome, LaFerrari, AMG).
// Every page shows the same six-video order with itself left out. Player ids marked TODO need the real links.
const fliers = "Frequent fliers use professional bookers and new online services to find award seats and redeem miles as airlines make it tougher";
const rvItem = (slug: string, title: string, cat: string, date: string, duration: string, image: string): VideoItem =>
  ({ slug, title, cat, date, duration, image });
const rvAll: VideoItem[] = [
  stripItem("bmw-vision-next-100"),
  rvItem("lamborghini-aventador-review", "Lamborghini Aventador review: the magnificent beauty", "Lamborghini", "Jan 8, 2017", "04:01", "/images/vs-lamborghini.jpg"),
  rvItem("bmw-i8-blue-chrome", "BMW i8 Blue Chrome \u2013 The powerful shiny pearl", "BMW", "Jan 7, 2017", "03:39", "/images/vs-bmw-chrome.jpg"),
  rvItem("ford-ecosport-families", "Ford EcoSport suits best for families and vacation", "Car Deals", "Jan 5, 2017", "08:03", "/images/vs-ford-ecosport.jpg"),
  rvItem("mercedes-amg-gt-c-roadster", "Mercedes-AMG GT C-Roadster \u2013 Classy yet innovative", "Car Deals", "Jan 4, 2017", "14:57", "/images/vs-mercedes-amg.jpg"),
  rvItem("ferrari-laferrari-limited", "Ferrari LaFerrari limited edition: Strong, bold and powerful", "Ferrari", "Jan 2, 2017", "08:17", "/images/vs-laferrari.jpg"),
];
const rvStrip = (slug: string) => rvAll.filter((x) => x.slug !== slug);
const rvVideo = (id: string, slug: string, excerpt: string): NonNullable<Article["video"]> =>
  ({ id, layout: "band", excerpt, items: rvStrip(slug) });
const rvT = (slug: string, cat: string): Teaser => { const v = rvAll.find((x) => x.slug === slug)!; return { slug, title: v.title, cat: cat, date: v.date, image: v.image }; };
const rvCrumbs = (...c: string[]): [string, string][] => [["News", "/#news"], ...c.map((x): [string, string] => [x, "/#news"])];

fit("ford-ecosport-families", { video: rvVideo("sDNXPbQOgLw", "ford-ecosport-families", fliers) });
fit("mercedes-amg-gt-c-roadster", { video: rvVideo("nLl0z0YC6hk", "mercedes-amg-gt-c-roadster", "Sed ut pervspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperia must, eaque ipsa quae\u2026") });

const rvStory = (slug: string, crumbs: [string, string][], id: string, prev: Teaser, next: Teaser) => {
  articles[slug] = { ...vstory(T.ford, crumbs, rvVideo(id, slug, boy)), prev, next, related: stdRel };
};
rvStory("lamborghini-aventador-review", rvCrumbs("Review", "Lamborghini"), "g_YToB10qUs", T.honda, chromeT);
rvStory("bmw-i8-blue-chrome", rvCrumbs("Review", "BMW"), "JKLw3Rq3Hd4", rvT("lamborghini-aventador-review", "Lamborghini"), T.ford);
rvStory("ferrari-laferrari-limited", rvCrumbs("Review", "Ferrari"), "C_E3bSFi8lI", T.amg, T.honda);

// Schumacher page as on the template: Car Deals trail, its own tags
articles["schumacher-f2001-sold"] = { ...articles["schumacher-f2001-sold"], crumbs: news("Car Deals"), tags: ["Car", "Racing", "Sold"] };


// ---- Racing section, matched to the template recordings ----
// "Let's Review this speedy Formula 1 car": Audi trail, five-video strip (Highspeed, Rolls, Koenigsegg, Bentley, BMW Vision), template tags
fit("review-speedy-formula-1", {
  crumbs: [["News", "/#news"], ["Review", "/#news"], ["Audi", "/#news"]],
  video: { id: "MXCYu_ROyhk", layout: "band", excerpt: boy, items: masterStrip.slice(0, 5) },
  tags: ["Beauty", "Design", "Entertainment", "Famous", "Interview", "Med"],
});

// Lamborghini UGR: template intro text and tags
fit("lamborghini-ugr-402", {
  video: { ...articles["lamborghini-ugr-402"].video!, excerpt: "I explained hastily that I had to leave my home, and so secured the dog cart. At the time it did not seem to me nearly so urgent" },
  tags: ["News", "Photo", "Politic", "Techology"],
});

// Race Rewind: centred headline over a wide player, Schumacher before / X-raid after, LA show + Mercedes + BMW i8 related
fit("race-rewind-homestead", {
  video: { id: "yerTSDJtJmM", layout: "center", excerpt: "", items: [] },
  prev: T.schu, next: T.xraid, related: [laT, mercT, T.bmw],
});

// Lamborghini UGR: template strip has two videos (Jaguar XKSS 02:01, Zenvo ST1 04:50)
fit("lamborghini-ugr-402", {
  video: {
    ...articles["lamborghini-ugr-402"].video!,
    items: [
      { slug: "jaguar-xkss-reborn", title: "Jaguar XKSS reborn \u2013 the Bold Beauty of an oldschool super car", cat: "Auto News", date: "Sep 29, 2017", duration: "02:01", image: "/images/jaguar-xkss.jpg" },
      { slug: "zenvo-st1-first-delivery", title: "Zenvo ST1 world\u2019s first delivery proves incredible performance", cat: "Auto News", date: "Sep 19, 2017", duration: "04:50", image: "/images/orange-girl-big.jpg" },
    ],
  },
});

// LaFerrari page as on the template: Audi R8 Spyder before, Honda Civic after
fit("ferrari-laferrari-limited", { prev: audiT, next: T.honda });


// ---- Fixes from the 2026-12-03 template recording ----
const brownT: Teaser = { slug: "brown-car-from-the-future", title: "This Brown car seems like a car from the future!", cat: "Auto News", date: "Jan 6, 2015", image: "/images/p3-brown-vision.jpg" };
const rallyRel = [T.neu, T.xraid, T.rewind];

// Beautiful blue Firelli: Don't miss it = High Speed Red, Up next = Let's Review; rally related
fit("blue-firelli-car", { prev: T.hs, next: T.f1, related: rallyRel });
// High Speed Red: Brown car before, Firelli after; rally related
fit("high-speed-red-car", { prev: brownT, next: T.firelli, related: rallyRel });

// BMW i8: two-video strip (LA Auto Show, High Speed Red), both 12:25
fit("bmw-i8-2017-sold-out", {
  video: {
    ...articles["bmw-i8-2017-sold-out"].video!,
    items: [
      { slug: "la-auto-show-2017", title: "At Los Angeles Auto Show 2017: What to expect?", cat: "Videos", date: "Nov 15, 2017", duration: "12:25", image: "/images/vs-alfa-red.jpg" },
      { slug: "high-speed-red-car", title: "High Speed Red car looks nice, wanna drive?", cat: "Audi", date: "Jan 6, 2015", duration: "12:25", image: "/images/vs-alfa-red.jpg" },
    ],
  },
});

// Highspeed Driving page: Admin comment, comments closed
fit("highspeed-driving-beware", {
  commentList: [
    { name: "Admin", avatar: "/images/avatar-paul.jpg", date: "Oct 19, 2017 - 10:02 am",
      text: "Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat facere possimus, omnis voluptas assumenda est, omnis dolor repellendus", up: 0, down: 2 },
  ],
});

// ---- Pages that used to fall back to the placeholder ----
const lafT: Teaser = { slug: "ferrari-laferrari-limited", title: "Ferrari LaFerrari limited edition: Strong, bold and powerful", cat: "Ferrari", date: "Jan 2, 2017", image: "/images/vs-laferrari.jpg" };
const plaidT: Teaser = { slug: "plaid-launch-run", title: "Inside a sub-two-second launch: what the Plaid feels like", cat: "Auto News", date: "Nov 28, 2026", image: "/images/art-schumacher-hero.jpg" };
const chargeT: Teaser = { slug: "charging-network-growth", title: "Supercharger sites keep multiplying along major highways", cat: "Auto News", date: "Nov 26, 2026", image: "/images/bmw-i8.jpg" };
const otaT: Teaser = { slug: "over-the-air-update", title: "An over-the-air update that quietly changes how the car drives", cat: "Auto News", date: "Nov 24, 2026", image: "/images/mercedes-interior.jpg" };

// Picture stories
articles["zenvo-st1-first-delivery"] = pic(zenvoT, "Auto News", "/images/orange-girl-big.jpg", "Orange sports car on a motor show stand", T.neu, hyundaiT, stdRel);
articles["audi-r8-spyder-2017"] = pic(audiT, "Audi", "/images/p5-audi-r8.jpg", "Audi R8 Spyder", T.f1, lafT, [T.neu, T.xraid, T.rewind]);
articles["charging-network-growth"] = pic(chargeT, "Auto News", "/images/bmw-i8.jpg", "Row of cars parked at a charging site", plaidT, otaT, [mercT, T.bmw, T.hspeed]);

// Video stories: the LA Auto Show strip lists the other videos, without itself
articles["la-auto-show-2017"] = vstory(
  laT, news("Videos"),
  { id: "2nfxop1QBq8", layout: "band", excerpt: dummy, items: stripAll.filter((x) => x.slug !== "la-auto-show-2017").slice(0, 5) },
);
articles["plaid-launch-run"] = vstory(
  plaidT, news("Auto News"),
  { id: "MXCYu_ROyhk", layout: "band", excerpt: dummy, items: stripAll.slice(0, 5) },
);

fit("la-auto-show-2017", { tags: ["Video"], prev: T.bmw, next: mercT, related: [mercT, T.bmw, T.hspeed] });
fit("plaid-launch-run", { tags: ["Video"], prev: otaT, next: chargeT, related: [mercT, T.bmw, T.hspeed] });
articles["over-the-air-update"] = pic(otaT, "Auto News", "/images/mercedes-interior.jpg", "Car interior with a large central screen", chargeT, plaidT, [mercT, T.bmw, T.hspeed]);


// ---- Full pages for the stories that only had the placeholder page (text lives in data/more-stories.ts) ----
{
  const slugOf = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const CATS = ["Auto News", "Car Deals", "Classic Cars", "Racing", "Review", "Showcase", "Super Cars", "Videos"];
  const uniq = new Map(_allPosts.map((x) => [x.slug, x]));
  const all = [...uniq.values()];
  const tz = (q: (typeof all)[number]): Teaser => ({ slug: q.slug, title: q.title, cat: q.cat, date: q.date, image: q.image ?? "/images/bmw-i8.jpg" });
  for (const [slug, st] of Object.entries(_stories)) {
    const me = uniq.get(slug);
    if (!me || articles[slug]) continue;
    const grp = _parentOf(me.cat)?.name;
    const same = all.filter((x) => (grp ? _parentOf(x.cat)?.name === grp : x.cat === me.cat) && x.image);
    const i = same.findIndex((x) => x.slug === slug);
    const prev = same[(i - 1 + same.length) % same.length];
    const next = same[(i + 1) % same.length];
    const related = all.filter((x) => x.slug !== slug && x.slug !== prev.slug && x.slug !== next.slug && x.image).slice(0, 3);
    articles[slug] = {
      crumbs: [["News", "/#news"], [me.cat, `/category/${slugOf(me.cat)}`]], // fixed below
      author: "Paul Smith", avatar: "/images/avatar-paul.jpg", comments: 0,
      bio: "Paul writes about electric cars, racing and the people who build them.",
      hero: `/images/${st.img}.jpg`, heroAlt: me.title,
      body: [
        { t: "lead", text: st.lead },
        { t: "p", text: st.p1 },
        { t: "h2", text: st.h },
        { t: "ul", items: st.items },
        { t: "p", text: st.p2 },
        { t: "newsletter", title: "Sign up to our newsletter!" },
      ],
      tags: st.tags,
      prev: tz(prev), next: tz(next), related: related.map(tz),
    };
  }
  // breadcrumbs of every story: Main category > Child category
  for (const [slug, a] of Object.entries(articles)) {
    const me = uniq.get(slug);
    const par = me && _parentOf(me.cat);
    if (me && par) {
      a.crumbs = (par.name === me.cat
        ? [[par.name, `/category/${par.slug}`]]
        : [[par.name, `/category/${par.slug}`], [me.cat, `/category/${slugOf(me.cat)}`]]) as [string, string][];
    }
  }
}
