// Stories shown in the blocks of the home page. Every block is filled with real Fastest Tesla stories
// (data/posts.ts, data/tesla-posts.ts), so the home page no longer carries the old template cars.
// To swap a story, change its slug here. Pictures, titles and dates come from the story itself.
import { posts, type Post } from "./posts";
import { teslaPosts, teslaStories } from "./tesla-posts";
import { stories } from "./more-stories";

type Byline = Post & { author: string };

const pool = new Map<string, Post>([...posts, ...teslaPosts].map((p) => [p.slug, p]));
const leadOf = (slug: string) => stories[slug]?.lead ?? teslaStories[slug]?.lead;

// One story of the home page: the story's own text instead of the template filler, with Paul Smith as author.
const pick = (slug: string, extra: Partial<Post> = {}): Byline => {
  const p = pool.get(slug);
  if (!p) throw new Error(`data/home.ts: there is no story with the slug "${slug}"`);
  return { ...p, excerpt: leadOf(slug) ?? p.excerpt, author: "Paul Smith", ...extra };
};
const hd = (name: string) => `/images/hd/${name}.jpg`; // enlarged, smoothed copy of a small picture
const byDate = (a: Post, b: Post) => Date.parse(b.date) - Date.parse(a.date);

// Hero slider (the big pictures at the top). All four pictures are 1600px wide or more.
export const heroPosts: Byline[] = [
  "drag-strip-showdown", // Cybertruck vs Porsche drag race
  "charging-network-growth", // Supercharger at night
  "fsd-supervised-what-it-does-and-what-you-still-have-to-do", // FSD screen
  "v3-vs-v4-superchargers-what-s-the-difference", // V4 Superchargers
].map((s) => pick(s));

// Big featured story and the three cards under it
export const bigPost: Byline = pick("first-roadster");
export const trioPosts: Byline[] = ["review-model-x", "plaid-launch-run", "review-model-3"].map((s) => pick(s));

// Right-hand slider and the Trending list
export const featSlides: Post[] = [
  "review-cybertruck",
  "grok-in-a-tesla-what-the-voice-assistant-can-do",
  "wall-connector-or-mobile-connector-which-one-do-you-need",
  "review-model-y",
].map((s) => pick(s));
export const trendingPosts: Post[] = [
  "plaid-launch-run", "charging-network-growth", "winter-range", "over-the-air-update", "review-model-y",
].map((s) => pick(s));

// Videos block, in grid order: big centre story, then left-top, left-bottom, right-top, right-bottom
export const videoLead: Post[] = [
  pick("winter-range", { image: hd("tesla-supercharger-snow") }),
  pick("plaid-launch-run"),
  pick("drag-strip-showdown"),
  pick("track-day-lessons"),
  pick("ev-conversions"),
];

// Review block: one tab per model. The tab picks the review whose `brand` matches, the rest stays the same.
const review = (slug: string): Byline => { const p = pick(slug); return { ...p, brand: p.sub }; };
export const reviewLead: Post[] = [
  "review-model-3", "review-model-y", "review-model-s", "review-model-x", "review-cybertruck",
  "review-model-3-performance", "review-model-y-long-range",
].map(review);
export const reviewFiller: Post[] = [
  "review-model-3-performance", "review-model-y-long-range", "used-model-3", "winter-range", "supercar-cabin-tech", "plaid-launch-run",
].map((s) => pick(s));
export const reviewTabs = ["Model 3", "Model Y", "Model S", "Model X", "Cybertruck"];

// Racing block, in grid order: big story on the left, then two on top and two below
export const racingLead: Post[] = [
  pick("plaid-launch-run", { duration: "03:02" }),
  pick("drag-strip-showdown"),
  pick("track-day-lessons"),
  pick("endurance-run"),
  pick("quarter-mile-record"),
];
export const racingTabs: Record<string, Post[]> = {
  Drag: [
    pick("plaid-launch-run", { sub: "Drag", duration: "03:02" }), pick("drag-strip-showdown"), pick("quarter-mile-record"),
    pick("model-s-plaid-or-long-range-is-the-extra-speed-worth-it", { sub: "Drag" }),
  ],
  Track: [
    pick("track-day-lessons"), pick("hill-climb-record"), pick("review-model-3-performance", { sub: "Track", image: hd("tesla-model-3-black") }),
  ],
  Endurance: [
    pick("endurance-run"),
    pick("cybertruck-towing-and-powershare-what-you-can-do-with-it", { sub: "Endurance", image: hd("tesla-cybertruck-dusk") }),
    pick("review-cybertruck", { sub: "Endurance" }),
  ],
};
export const racingTabNames = Object.keys(racingTabs);

// "Recently News" feed, pages 1 to 5: the newest stories after the six already shown in the Latest News block
const newest = [...teslaPosts].sort(byDate).slice(6).map((p) => pick(p.slug));
export const feedLead: Post[] = newest.slice(0, 6);
export const feedPage2: Post[] = newest.slice(6, 12);
export const feedPage3: Post[] = newest.slice(12, 18);
export const feedPage4: Post[] = newest.slice(18, 24);
export const feedPage5: Post[] = newest.slice(24, 30);

// Sidebar "Popular posts": three slides, then four list items
export const popularLead: Post[] = [
  "review-model-y", "plaid-launch-run", "cybertruck-care-keeping-stainless-steel-looking-sharp",
  "powerwall-3-what-it-does-for-a-home", "model-y-vs-hyundai-ioniq-5-how-to-compare-them-fairly",
  "how-to-check-a-used-tesla-s-battery-health", "phone-key-not-working-a-simple-troubleshooting-list",
].map((s) => pick(s));
