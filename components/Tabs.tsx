"use client";
import { useState } from "react";
import Card from "./Card";
import type { Post } from "@/data/posts";

export default function Tabs({ id, title, tabs, posts, by }: {
  id: string; title: string; tabs: string[]; posts: Post[]; by: "cat" | "sub";
}) {
  const [t, setT] = useState("All");
  const list = posts.filter((p) => t === "All" || p[by] === t).slice(0, 6);
  return (
    <section id={id} className="blk">
      <div className="bh">
        <h3>{title}</h3>
        <div className="tabs">
          {["All", ...tabs].map((x) => (
            <button key={x} className={x === t ? "on" : ""} onClick={() => setT(x)}>{x}</button>
          ))}
        </div>
      </div>
      <div className="grid">
        {list.length ? list.map((p) => <Card key={p.slug} p={p} />) : <p className="empty">No stories in this tab yet.</p>}
      </div>
    </section>
  );
}
