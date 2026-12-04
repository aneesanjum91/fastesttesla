import "server-only";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Post as CmsPost, Media } from "@/payload-types";
import type { Post } from "@/data/posts";
import type { Article, Block, Teaser } from "@/data/articles";

// ---------------------------------------------------------------------------
// Reads posts that were written in the CMS (saved in the database) and converts
// them into the Post / Article shapes the site's components already understand.
// ---------------------------------------------------------------------------

const FALLBACK_IMG = "/images/art-desk-wide.jpg";

const fmtDate = (iso?: string | null) =>
  new Date(iso ?? Date.now()).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// stable colour for the gradient fallback when a post has no picture
const hueOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

const mediaUrl = (m: CmsPost["heroImage"]): { url?: string; alt?: string } => {
  if (!m || typeof m === "number") return {};
  const md = m as Media;
  return { url: md.url ?? undefined, alt: md.alt };
};

export type CmsListPost = Post & { featured?: boolean };

function toPost(d: CmsPost): CmsListPost {
  const { url } = mediaUrl(d.heroImage);
  return {
    slug: d.slug,
    title: d.title,
    cat: d.category,
    date: fmtDate(d.publishedAt ?? d.createdAt),
    excerpt: d.excerpt,
    hue: hueOf(d.slug),
    author: d.author ?? "Staff Writer",
    ...(url ? { image: url, thumb: url } : {}),
    ...(d.featured ? { featured: true } : {}),
    ...(d.isVideo ? { video: true } : {}),
    ...(typeof d.score === "number" ? { score: d.score } : {}),
  };
}

async function find(where: Record<string, unknown>, limit: number) {
  const payload = await getPayload({ config });
  return payload.find({
    collection: "posts",
    where: { _status: { equals: "published" }, ...where },
    sort: "-publishedAt",
    limit,
    depth: 1,
    draft: false,
    overrideAccess: false, // behave like the public: published posts only
  });
}

/** Newest published posts from the CMS. Never throws: if the DB is unreachable the site still renders. */
export async function getCmsPosts(limit = 30): Promise<CmsListPost[]> {
  try {
    return (await find({}, limit)).docs.map(toPost);
  } catch (e) {
    console.error("[cms] could not load posts:", e);
    return [];
  }
}

// ---- rich text (Lexical JSON) -> the site's Block[] ----
type LNode = { type: string; text?: string; format?: number | string; tag?: string; listType?: string; children?: LNode[]; fields?: { url?: string }; url?: string; value?: unknown };

function inlineText(nodes: LNode[] = []): string {
  return nodes.map((n) => {
    if (n.type === "linebreak") return " ";
    if (n.type === "link" || n.type === "autolink") {
      const href = n.fields?.url ?? n.url ?? "#";
      return `[${inlineText(n.children)}](${href})`;
    }
    if (n.type === "text") {
      const t = n.text ?? "";
      return typeof n.format === "number" && n.format & 1 && t.trim() ? `**${t}**` : t;
    }
    return inlineText(n.children);
  }).join("");
}

function toBlocks(root: unknown): Block[] {
  const kids = ((root as { root?: LNode })?.root?.children ?? []) as LNode[];
  const out: Block[] = [];
  for (const n of kids) {
    switch (n.type) {
      case "paragraph": {
        const text = inlineText(n.children).trim();
        if (text) out.push({ t: out.some((b) => b.t === "lead" || b.t === "p") ? "p" : "lead", text });
        break;
      }
      case "heading": {
        const text = inlineText(n.children).trim();
        if (text) out.push({ t: n.tag === "h1" || n.tag === "h2" ? "h2" : "h3", text });
        break;
      }
      case "list": {
        const items = (n.children ?? []).map((li) => inlineText(li.children).trim()).filter(Boolean);
        if (items.length) out.push({ t: n.listType === "number" ? "ol" : "ul", items });
        break;
      }
      case "quote": {
        const text = inlineText(n.children).trim();
        if (text) out.push({ t: "quote", text, by: "" });
        break;
      }
      case "upload": {
        const v = n.value as Media | undefined;
        if (v && typeof v === "object" && v.url) out.push({ t: "wide", src: v.url, alt: v.alt ?? "", caption: v.alt ?? "" });
        break;
      }
    }
  }
  return out;
}

const teaser = (p: Post): Teaser => ({ slug: p.slug, title: p.title, cat: p.cat, date: p.date, image: p.image ?? FALLBACK_IMG });

/** One published post by slug, ready for <Article />. `extras` are static stories used to pad prev/next/related. */
export async function getCmsArticle(slug: string, extras: Post[]): Promise<{ post: Post; article: Article } | null> {
  let doc: CmsPost | undefined;
  let others: Post[] = [];
  try {
    doc = (await find({ slug: { equals: slug } }, 1)).docs[0];
    if (!doc) return null;
    others = (await find({ slug: { not_equals: slug } }, 6)).docs.map(toPost);
  } catch (e) {
    console.error("[cms] could not load post:", e);
    return null;
  }
  const post = toPost(doc);
  const pool = [...others, ...extras.filter((x) => x.image && x.slug !== slug)];
  const { url, alt } = mediaUrl(doc.heroImage);
  const article: Article = {
    crumbs: [["News", "/#news"], [post.cat, "/#news"]],
    author: post.author ?? "Staff Writer",
    avatar: "/images/avatar-paul.jpg",
    comments: 0,
    bio: `${post.author ?? "Staff Writer"} writes for Fastest Tesla.`,
    hero: url ?? FALLBACK_IMG,
    heroAlt: alt ?? post.title,
    body: toBlocks(doc.content),
    tags: (doc.tags ?? []).map((t) => t.tag).filter(Boolean),
    prev: teaser(pool[0]),
    next: teaser(pool[1]),
    related: pool.slice(2, 5).map(teaser),
  };
  return { post, article };
}
