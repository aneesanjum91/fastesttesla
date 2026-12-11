import type { CSSProperties } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import AdFrame from "./AdFrame";
import { appearanceCss, cleanLayout, creativeHtml, hasSpacing, isConfigured, normalizeAd, parseSize, safeHref, type AdDoc } from "@/lib/ads";

// One component for every ad position on the site. The position is set up in Dashboard -> Ads Manager:
//   format  HTML / script code (sandboxed frame), image banner, direct video, or native feed ad
//   sizes   per device (desktop / tablet / mobile), label "Advertisement", optional close button
//   it counts impressions, clicks and closes
// variants:  "side" tall banner in the left margin | "wide" leaderboard | "box" sidebar box
//            "sticky" fixed bar at the bottom of the screen | "native" a card in a story list
// What it shows, in order:
//   1. nothing, if ads are off globally (Settings), the position is off (Ads Manager) or it is off for this article
//   2. the article's own ad code (Ads Manager -> Article Page), if there is one
//   3. the ad configured for the position
//   4. the built-in `src` banner, or a labelled placeholder (sticky and native show nothing instead)
export type AdVariant = "side" | "wide" | "box" | "sticky" | "native";

const SIZES: Record<AdVariant, string> = { side: "364×1079", wide: "1310×161", box: "571×483", sticky: "", native: "" };

async function adState(id: string, postSlug?: string): Promise<{ on: boolean; ad: Partial<AdDoc> | null }> {
  try {
    const payload = (await getPayload({ config })) as any;
    const [res, settings, post] = await Promise.all([
      payload.find({ collection: "ads", where: { slotId: { equals: id } }, limit: 1, depth: 0 }),
      payload.findGlobal({ slug: "site-settings", depth: 0 }),
      postSlug
        ? payload.find({ collection: "posts", where: { slug: { equals: postSlug } }, limit: 1, depth: 0, select: { adOverrides: true } })
        : Promise.resolve(null),
    ]);
    if (settings?.enableAds === false) return { on: false, ad: null };
    const ad = res.docs[0] as (Partial<AdDoc> & { enabled?: boolean }) | undefined;
    if (ad?.enabled === false) return { on: false, ad: null };
    const o = post?.docs?.[0]?.adOverrides?.find((x: { slotId: string }) => x.slotId === id);
    if (o?.enabled === false) return { on: false, ad: null };
    if (o?.snippet?.trim()) return { on: true, ad: { ...ad, slotId: id, format: "html", snippet: o.snippet } };
    return { on: true, ad: ad ? normalizeAd(ad) : null };
  } catch {
    return { on: true, ad: null }; // database problem: keep the built-in ad visible
  }
}

const dims = (ad: Partial<AdDoc>) => {
  const [d, t, m] = [parseSize(ad.sizes?.desktop), parseSize(ad.sizes?.tablet), parseSize(ad.sizes?.mobile)];
  if (!d && !t && !m) return undefined;
  const v: Record<string, number> = {};
  const set = (k: string, s: [number, number] | null) => { if (s) { v[`--${k}w`] = s[0]; v[`--${k}h`] = s[1]; } };
  set("d", d ?? t ?? m); set("t", t); set("m", m);
  return v as CSSProperties;
};

// padding / margin per device from Ads Manager -> Edit Ad -> Sizing, as CSS variables (globals.css picks the right device)
const spacing = (ad: Partial<AdDoc>) => {
  const l = cleanLayout(ad.layout);
  const v: Record<string, number> = {};
  for (const [k, p] of [["d", "desktop"], ["t", "tablet"], ["m", "mobile"]] as const) {
    v[`--${k}px`] = l[p].padX; v[`--${k}py`] = l[p].padY; v[`--${k}mx`] = l[p].marginX; v[`--${k}my`] = l[p].marginY;
  }
  return { vars: v as CSSProperties, pad: hasSpacing(l, ["padX", "padY"]), mar: hasSpacing(l, ["marginX", "marginY"]) };
};

export default async function AdSlot({
  id, variant, src, alt, href, className = "", style, postSlug, hideIfEmpty = false,
}: {
  id: string; variant: AdVariant; src?: string; alt: string; href?: string; className?: string; style?: CSSProperties; postSlug?: string; hideIfEmpty?: boolean;
}) {
  const { on, ad } = await adState(id, postSlug);
  if (!on) return null;
  const live = !!ad && isConfigured(ad);
  const hideEmpty = hideIfEmpty || variant === "sticky" || variant === "native";
  if (!live && hideEmpty && !src) return null; // no ad and no built-in banner: show nothing

  let body: React.ReactNode;
  if (live && ad) {
    // every URL an editor can type goes through safeHref(): only http(s) and site-relative links survive (no javascript:, data:, ...)
    if (ad.format === "native") {
      const n = ad.native || {};
      const nImg = safeHref(n.image);
      body = (
        <a className="ad-native" href={safeHref(ad.clickUrl) || "#"} target="_blank" rel="noopener noreferrer sponsored">
          {nImg && <img src={nImg} alt="" />}
          <span className="ad-native__t"><small>{n.sponsorLabel || "Sponsored"}{n.sponsorName ? ` · ${n.sponsorName}` : ""}</small><b>{n.title}</b>{n.excerpt && <em>{n.excerpt}</em>}</span>
        </a>
      );
    } else if (ad.format === "html" || !ad.format) {
      // ad code runs in a sandboxed iframe: third-party tags work, but cannot touch the site, its cookies or its login
      const doc = `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>html,body{margin:0;overflow:hidden;background:transparent}</style></head><body>${creativeHtml(ad)}</body></html>`;
      body = <iframe className="ad-frame" title={alt} loading="lazy" srcDoc={doc} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" />;
    } else if (ad.format === "video") {
      const click = safeHref(ad.clickUrl);
      const v = <video className="ad-creative" src={safeHref(ad.mediaUrl)} autoPlay muted loop playsInline />;
      body = click ? <a href={click} target="_blank" rel="noopener noreferrer sponsored">{v}</a> : v;
    } else {
      const click = safeHref(ad.clickUrl);
      const img = <img className="ad-creative" src={safeHref(ad.mediaUrl)} alt={alt} />;
      body = click ? <a href={click} target="_blank" rel="noopener noreferrer sponsored" aria-label={alt}>{img}</a> : img;
    }
  } else {
    const img = src ? <img src={src} alt={alt} /> : <span className="ad-ph"><b>Ad slot</b><i>{id}</i><small>{SIZES[variant]}</small></span>;
    body = href ? <a href={href} target="_blank" rel="noopener noreferrer sponsored" aria-label={alt}>{img}</a> : img;
  }

  const sized = live && ad ? dims(ad) : undefined;
  const sp = live && ad ? spacing(ad) : null;
  const look = live && ad ? appearanceCss(ad.appearance) : undefined; // border / background / shadow from Edit Ad -> Appearance
  return (
    <AdFrame
      slotId={id} track={live} closable={live ? !!ad?.showClose : variant === "sticky"}
      label={live && ad?.showLabel !== false ? ad?.labelText || "Advertisement" : undefined}
      className={`ad ad-${variant} ${sized ? "ad-sized" : ""} ${sp?.pad ? "ad-pad" : ""} ${sp?.mar ? "ad-mar" : ""} ${className}`.replace(/\s+/g, " ").trim()}
      style={{ ...style, ...sized, ...(sp?.pad || sp?.mar ? sp.vars : {}) }}
      innerStyle={look && Object.keys(look).length ? (look as CSSProperties) : undefined}
    >
      {body}
    </AdFrame>
  );
}
