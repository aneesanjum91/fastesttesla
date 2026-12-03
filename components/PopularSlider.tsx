"use client";
import Link from "next/link";
import { bg } from "./bg";
import { useLoop } from "./useLoop";
import type { Post } from "@/data/posts";

// Tall 318x480 slider used at the top of "Popular posts" (same look as the demo's sidebar slider).
export default function PopularSlider({ posts }: { posts: Post[] }) {
  const n = posts.length;
  const { i, a, anim, go } = useLoop(n, 5000);
  const slides = [...posts, posts[0]];
  return (
    <div className="ps">
      <div className="ps-track" style={{ transform: `translateX(-${i * 100}%)`, transition: anim ? undefined : "none" }}>
        {slides.map((p, k) => (
          <article className="vc" key={`${p.slug}-${k}`}>
            <Link href={`/post/${p.slug}`} className="vlink" style={bg(p)} aria-label={p.title} />
            <div className="vcopy">
              <div className="vtop">
                <span className="stag">{p.sub ?? p.cat}</span>
                <span className="nmeta">{p.date}</span>
              </div>
              <h4><Link href={`/post/${p.slug}`}>{p.title}</Link></h4>
            </div>
          </article>
        ))}
      </div>
      <div className="fs-dots">
        {posts.map((_, k) => <i key={k} className={k === a ? "on" : ""} onClick={() => go(k)} />)}
      </div>
    </div>
  );
}
