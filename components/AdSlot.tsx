import type { CSSProperties } from "react";

// One component for every ad position on the site, so new slots in later designs are a single line.
//   variant "side"  - tall banner in the left page margin, stays in view while its section scrolls
//   variant "wide"  - full-width leaderboard inside the content column
//   variant "box"   - sidebar box
// If `src` is missing the slot still renders as a labelled placeholder, so a position is never lost.
export type AdVariant = "side" | "wide" | "box";

const SIZES: Record<AdVariant, string> = { side: "364×1079", wide: "1310×161", box: "571×483" };

export default function AdSlot({
  id, variant, src, alt, href, className = "", style,
}: {
  id: string; variant: AdVariant; src?: string; alt: string; href?: string; className?: string; style?: CSSProperties;
}) {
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
