import Link from "next/link";
import type { CSSProperties } from "react";
import type { Post } from "@/data/posts";

export default function Card({ p, small }: { p: Post; small?: boolean }) {
  const href = `/post/${p.slug}`;
  return (
    <article className={small ? "card sm" : "card"}>
      <Link href={href} className="thumb" style={{ "--h": p.hue, ...(p.image ? { backgroundImage: `url(${p.image})` } : {}) } as CSSProperties} aria-label={p.title}>
        <span className="tag">{p.sub ?? p.cat}</span>
        {p.score && <b className="score">{p.score.toFixed(1)}</b>}
        {p.video && <em className="play">▶</em>}
      </Link>
      <div>
        <h4><Link href={href}>{p.title}</Link></h4>
        <small>{p.date}</small>
      </div>
    </article>
  );
}
