"use client";
import { useState } from "react";
import Link from "next/link";
import { bg, sq } from "./bg";
import type { Post } from "@/data/posts";

const TABS = ["Auto News", "Car Deals", "Classic Cars", "Racing"];
const MORE = ["Review", "Showcase", "Super Cars", "Videos"];

const match = (p: Post, key: string | null) =>
  !key || (key === "Videos" ? !!p.video : p.cat === key);

export default function NewsBlock({ id, title, posts, lead, tabData }: { id: string; title: string; posts: Post[]; lead?: Post[]; tabData?: Record<string, Post[]> }) {
  const [t, setT] = useState<string | null>(null); // null = everything, like the demo's default view
  const list = t === null && lead ? lead : t && tabData?.[t] ? tabData[t] : posts
    .filter((p) => match(p, t))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 6);
  const top = list.slice(0, 2);
  const rest = list.slice(2);
  const pick = (k: string) => setT(t === k ? null : k);
  return (
    <section id={id} className="blk">
      <div className="bh">
        <h3>{title}</h3>
        <div className="tabs">
          {TABS.map((x) => (
            <button key={x} className={x === t ? "on" : ""} onClick={() => pick(x)}>{x}</button>
          ))}
          <span className={MORE.includes(t ?? "") ? "more on" : "more"}>
            <button type="button" aria-haspopup="true">More <i className="caret" /></button>
            <ul>
              {MORE.map((x) => (
                <li key={x}><button className={x === t ? "on" : ""} onClick={() => pick(x)}>{x}</button></li>
              ))}
            </ul>
          </span>
        </div>
      </div>
      <div className="ngrid">
        {top.map((p) => (
          <article className="nf" key={p.slug}>
            <Link href={`/post/${p.slug}`} className="thumb" style={bg(p)} aria-label={p.title}>
              <span className="stag">{(p.sub ?? p.cat).split(" ")[0]}</span>
            </Link>
            <div className="nmeta"><b>{p.author ?? "Staff Writer"}</b> - {p.date}</div>
            <h4><Link href={`/post/${p.slug}`}>{p.title}</Link></h4>
            <p>{p.excerpt}</p>
          </article>
        ))}
        {rest.map((p) => (
          <article className="nl" key={p.slug}>
            <Link href={`/post/${p.slug}`} className="thumb" style={sq(p)} aria-label={p.title} />
            <div>
              <div className="nmeta"><b>{p.sub ?? p.cat}</b> - {p.date}</div>
              <h4><Link href={`/post/${p.slug}`}>{p.title}</Link></h4>
            </div>
          </article>
        ))}
        {!list.length && <p className="empty">No stories in this tab yet.</p>}
      </div>
    </section>
  );
}
