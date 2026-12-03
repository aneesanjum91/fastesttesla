"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { bg } from "./bg";
import type { Post } from "@/data/posts";

export default function Feed({ posts, lead, page2, page3, page4, page5 }: { posts: Post[]; lead?: Post[]; page2?: Post[]; page3?: Post[]; page4?: Post[]; page5?: Post[] }) {
  const per = 6;
  const sorted = [...posts].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const chunks: Post[][] = [];
  for (let k = 0; k < sorted.length; k += per) chunks.push(sorted.slice(k, k + per));
  const pageList = lead ? [lead, ...(page2 ? [page2] : []), ...(page3 ? [page3] : []), ...(page4 ? [page4] : []), ...(page5 ? [page5] : []), ...chunks].slice(0, 6) : chunks; // demo shows "Page n of 6"
  const pages = pageList.length;
  const [pg, setPg] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const go = (k: number) => {
    setPg(k);
    // jump back to the top of the feed (the "Recently News" heading) after the new page renders
    requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  // page numbers like the demo: first, last and two either side of the current page, "..." for gaps
  const items: (number | null)[] = [];
  for (let k = 0; k < pages; k++) {
    if (k === 0 || k === pages - 1 || Math.abs(k - pg) <= 2) items.push(k);
    else if (items[items.length - 1] !== null) items.push(null);
  }
  return (
    <section id="feed" className="blk" ref={ref}>
      <div className="bh"><h3>Recently News</h3></div>
      <div>
        {pageList[pg].map((p) => (
          <article className="rr" key={p.slug}>
            <Link href={`/post/${p.slug}`} className="thumb" style={bg(p)} aria-label={p.title} />
            <div>
              <div className="nmeta"><b>{p.sub ?? p.cat}</b> - {p.date}</div>
              <h4><Link href={`/post/${p.slug}`}>{p.title}</Link></h4>
              <p>{p.excerpt}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="pagerow">
        <div className="pager">
          {pg > 0 && <button aria-label="Previous page" onClick={() => go(pg - 1)}>&#9666;</button>}
          {items.map((k, x) =>
            k === null ? <button key={x} disabled>...</button>
              : <button key={x} className={k === pg ? "on" : ""} onClick={() => go(k)}>{k + 1}</button>
          )}
          {pg < pages - 1 && <button aria-label="Next page" onClick={() => go(pg + 1)}>&#9656;</button>}
        </div>
        <span>Page {pg + 1} of {pages}</span>
      </div>
    </section>
  );
}
