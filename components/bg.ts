import type { CSSProperties } from "react";
import type { Post } from "@/data/posts";

export const bg = (p: Post) =>
  ({ "--h": p.hue, ...(p.image ? { backgroundImage: `url(${p.image})` } : {}) }) as CSSProperties;

// Small square thumbnails (list items) use the template's own 80/86px crops when there is one
export const sq = (p: Post) =>
  ({ "--h": p.hue, ...((p.thumb ?? p.image) ? { backgroundImage: `url(${p.thumb ?? p.image})` } : {}) }) as CSSProperties;
