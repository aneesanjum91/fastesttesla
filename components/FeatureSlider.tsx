"use client";
import Link from "next/link";
import { bg } from "./bg";
import { useLoop } from "./useLoop";
import type { Post } from "@/data/posts";

export default function FeatureSlider({ posts }: { posts: Post[] }) {
  const n = posts.length;
  const { i, a, anim, go } = useLoop(n, 4000);
  const slides = [...posts, posts[0]];
  return (
    <div className="fs">
      <div className="fs-track" style={{ transform: `translateX(-${i * 100}%)`, transition: anim ? undefined : "none" }}>
        {slides.map((p, k) => (
          <div className="fs-slide" key={`${p.slug}-${k}`} style={bg(p)}>
            <div className="fs-copy">
              <span className="htag">{p.cat}</span>
              <small>{p.date}</small>
              <h3><Link href={`/post/${p.slug}`}>{p.title}</Link></h3>
            </div>
          </div>
        ))}
      </div>
      <div className="fs-dots">
        {posts.map((_, k) => <i key={k} className={k === a ? "on" : ""} onClick={() => go(k)} />)}
      </div>
    </div>
  );
}
