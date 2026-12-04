import type { CSSProperties } from "react";
import { getPayload } from "payload";
import config from "@payload-config";

// One component for every ad position on the site, so new slots in later designs are a single line.
//   variant "side"  - tall banner in the left page margin, stays in view while its section scrolls
//   variant "wide"  - full-width leaderboard inside the content column
//   variant "box"   - sidebar box
// If `src` is missing the slot still renders as a labelled placeholder, so a position is never lost.
export type AdVariant = "side" | "wide" | "box";

const SIZES: Record<AdVariant, string> = { side: "364×1079", wide: "1310×161", box: "571×483" };

// Hides itself when the position is switched off in the dashboard (Ads Manager) or ads are disabled globally in Settings.
async function isOn(id: string): Promise<boolean> {
  try {
    const payload = (await getPayload({ config })) as any;
    const [ad, settings] = await Promise.all([
      payload.find({ collection: "ads", where: { slotId: { equals: id } }, limit: 1, depth: 0 }),
      payload.findGlobal({ slug: "site-settings", depth: 0 }),
    ]);
    if (settings?.enableAds === false) return false;
    return ad.docs[0]?.enabled !== false;
  } catch {
    return true; // database problem: keep the ad visible
  }
}

export default async function AdSlot({
  id, variant, src, alt, href, className = "", style,
}: {
  id: string; variant: AdVariant; src?: string; alt: string; href?: string; className?: string; style?: CSSProperties;
}) {
  if (!(await isOn(id))) return null;
  const body = src ? (
    <img src={src} alt={alt} />
  ) : (
    <span className="ad-ph"><b>Ad slot</b><i>{id}</i><small>{SIZES[variant]}</small></span>
  );
  return (
    <div className={`ad ad-${variant} ${className}`.trim()} data-ad-slot={id} style={style}>
      <div className="ad-in">
        {href ? <a href={href} target="_blank" rel="noopener noreferrer sponsored" aria-label={alt}>{body}</a> : body}
      </div>
    </div>
  );
}
