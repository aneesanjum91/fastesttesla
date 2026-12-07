// The category tree of Fastest Tesla: 6 main-menu categories, each with child categories.
// One source of truth, used by the header menu, the homepage, the category pages, the post form (CMS) and the dashboard.
// To add or rename a category, edit it here (no other file needs to change).
export type Child = { name: string; slug: string; desc: string };
export type Parent = { name: string; slug: string; short: string; desc: string; children: Child[] };

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const P = (name: string, short: string, desc: string, kids: [string, string][]): Parent => ({
  name, slug: slugify(name), short, desc,
  children: kids.map(([n, d]) => ({ name: n, slug: slugify(n), desc: d })),
});

export const CATEGORY_TREE: Parent[] = [
  P("Tesla Models", "Models", "Vehicle hubs: core evergreen pages for model-specific searches, trim comparisons and refresh details.", [
    ["Model 3", "Standard RWD, Long Range, Performance, and the “Highland” refresh guides."],
    ["Model Y", "Standard, Long Range, Performance, Model Y L (three-row), and the “Juniper” refresh updates."],
    ["Model S", "Long Range, Plaid, and legacy generation buying guides."],
    ["Model X", "Standard, Plaid, Falcon Wing door mechanics, and 5/6/7-seat configurations."],
    ["Cybertruck", "Dual Motor, Cyberbeast, stainless steel care, towing, and Powershare."],
    ["Upcoming & Commercial", "Next-Gen Roadster, Cybercab (Robotaxi), Robovan, and Tesla Semi."],
  ]),
  P("Software, FSD & AI Updates", "Software & FSD", "Tesla updates cars like smartphones, so software coverage brings readers back again and again.", [
    ["Full Self-Driving (FSD)", "Supervised version releases, hardware (HW3 vs. AI4/HW4) breakdowns, and real-world test reports."],
    ["OTA Software Releases", "Major holiday updates, UI changes, and hidden feature patch notes."],
    ["In-Cabin Tech & Grok AI", "Tesla Arcade, Theater apps, voice commands, and Sentry Mode/Dashcam updates."],
    ["Tesla Mobile App", "Remote controls, phone key troubleshooting, and third-party API integrations."],
  ]),
  P("Charging & Battery Tech", "Charging & Battery", "The biggest barrier, and the biggest curiosity, for people thinking about buying an EV.", [
    ["Supercharger Network", "V3 vs. V4 stalls, NACS adoption by rival automakers, and idle fee rules."],
    ["Home Charging", "Wall Connector installation, Mobile Connector adapters, and off-peak scheduling."],
    ["Battery Science & Range", "LFP vs. NCA/4680 cells, cold-weather range loss, and degradation myths."],
    ["Tesla Energy Ecosystem", "Powerwall 3, Solar Roof, and vehicle-to-home (Powershare) integration."],
  ]),
  P("Buying, Pricing & Comparisons", "Buying & Pricing", "High-intent pages for readers who are ready to compare, calculate and choose.", [
    ["Price Tracker & Incentives", "Regional price drops, tax credits, and lease vs. finance breakdowns."],
    ["Head-to-Head Comparisons", "Model Y vs. Hyundai Ioniq 5, Model 3 vs. BYD Seal, Cybertruck vs. Rivian R1T."],
    ["Used Tesla Buying Guide", "Battery health checks, warranty transfers, and what to inspect before buying pre-owned."],
    ["Insurance & Total Cost of Ownership", "Tesla Insurance states, registration fees, and gas-vs-electric savings."],
  ]),
  P("Ownership, Maintenance & Mods", "Ownership & Mods", "Practical content for people who already have a Tesla in the garage.", [
    ["Maintenance & Service", "Tire rotations, cabin air filters, wiper blades, and 12V/16V low-voltage battery swaps."],
    ["Troubleshooting & Recalls", "Over-the-air recall fixes, phantom braking, and screen reboot tricks."],
    ["Must-Have Accessories", "All-weather floor mats, screen protectors, roof sunshades, and center console organizers."],
    ["Performance & Mods", "Unplugged Performance upgrades, wheel/tire packages, PPF wraps, and ceramic coatings."],
  ]),
  P("News, Rumors & Industry Analysis", "News & Rumors", "Fast-moving editorial coverage, built to be shared.", [
    ["Breaking News", "Quarterly delivery numbers, earnings calls, and executive announcements."],
    ["Gigafactory Watch", "Production milestones and expansion updates from Fremont, Texas, Berlin, Shanghai, and Mexico."],
    ["Leaks & Spy Shots", "Camouflaged test mules, patent filings, and supply chain rumors."],
  ]),
];

// The old demo categories were removed. They are only listed here to move old posts into the new categories.
export const LEGACY_CATEGORIES = ["Auto News", "Car Deals", "Classic Cars", "Racing", "Review", "Showcase", "Super Cars", "Videos"] as const;
export const LEGACY_TO_TOPIC: Record<string, string> = {
  "Auto News": "Breaking News", "Car Deals": "Price Tracker & Incentives", "Classic Cars": "Performance & Mods", Racing: "Breaking News",
  Review: "Head-to-Head Comparisons", Showcase: "Performance & Mods", "Super Cars": "Breaking News", Videos: "Breaking News",
};
// Demo stories that clearly belong somewhere more specific
export const SLUG_TOPIC: Record<string, string> = {
  "review-model-s": "Model S", "plaid-launch-run": "Model S", "review-model-3": "Model 3", "review-model-3-performance": "Model 3",
  "review-model-x": "Model X", "review-model-y": "Model Y", "review-model-y-long-range": "Model Y", "review-cybertruck": "Cybertruck",
  "charging-network-growth": "Supercharger Network", "over-the-air-update": "OTA Software Releases", "winter-range": "Battery Science & Range",
  "used-model-3": "Used Tesla Buying Guide", "lease-vs-buy": "Price Tracker & Incentives", "supercar-cabin-tech": "In-Cabin Tech & Grok AI",
  "first-roadster": "Upcoming & Commercial", "ev-conversions": "Performance & Mods",
};
/** The new category of a post: its own if it already has one, else the closest match for an old demo post. */
export function topicOf(slug: string, cat: string): string {
  if (SLUG_TOPIC[slug]) return SLUG_TOPIC[slug];
  if (TREE_NAMES.includes(cat)) return cat;
  return LEGACY_TO_TOPIC[cat] ?? "Breaking News";
}

export const TREE_NAMES = CATEGORY_TREE.flatMap((p) => [p.name, ...p.children.map((c) => c.name)]);
export const ALL_CATEGORY_NAMES = TREE_NAMES;

// Options of the "Category" field in the CMS post form
export const CATEGORY_OPTIONS = [
  ...CATEGORY_TREE.flatMap((p) => [
    { label: `${p.name} (main)`, value: p.name },
    ...p.children.map((c) => ({ label: `${p.name} › ${c.name}`, value: c.name })),
  ]),
];

/** Same lookups as findCategory/parentOf, but on any tree (for example the one saved in the database). */
export function findIn(tree: Parent[], slug: string): Found | undefined {
  for (const p of tree) {
    if (p.slug === slug) return { kind: "parent", name: p.name, slug: p.slug, desc: p.desc, parent: p, names: [p.name, ...p.children.map((c) => c.name)] };
    const c = p.children.find((x) => x.slug === slug);
    if (c) return { kind: "child", name: c.name, slug: c.slug, desc: c.desc, parent: p, names: [c.name] };
  }
  return undefined;
}
export const parentIn = (tree: Parent[], name: string): Parent | undefined =>
  tree.find((p) => p.name === name || p.children.some((c) => c.name === name));

export type Found =
  | { kind: "parent"; name: string; slug: string; desc: string; parent: Parent; names: string[] }
  | { kind: "child"; name: string; slug: string; desc: string; parent: Parent; names: string[] };

/** Look a category up by its URL slug. `names` is every category name whose posts belong on that page. */
export function findCategory(slug: string): Found | undefined {
  for (const p of CATEGORY_TREE) {
    if (p.slug === slug) return { kind: "parent", name: p.name, slug: p.slug, desc: p.desc, parent: p, names: [p.name, ...p.children.map((c) => c.name)] };
    const c = p.children.find((x) => x.slug === slug);
    if (c) return { kind: "child", name: c.name, slug: c.slug, desc: c.desc, parent: p, names: [c.name] };
  }
  return undefined;
}

/** The main category a post belongs to, for showing "Tesla Models › Model 3". */
export function parentOf(name: string): Parent | undefined {
  return CATEGORY_TREE.find((p) => p.name === name || p.children.some((c) => c.name === name));
}
