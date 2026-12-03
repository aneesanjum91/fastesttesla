import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import Card from "@/components/Card";
import { posts, allPosts } from "@/data/posts";
import { articles } from "@/data/articles";
import Article from "@/components/Article";

export function generateStaticParams() {
  return allPosts.map((p) => ({ slug: p.slug }));
}

export default function PostPage({ params }: { params: { slug: string } }) {
  const p = allPosts.find((x) => x.slug === params.slug);
  if (!p) notFound();
  const full = articles[p.slug];
  if (full) return <Article post={p} a={full} />;
  const more = posts.filter((x) => x.slug !== p.slug && x.cat === p.cat).slice(0, 3);
  return (
    <article className="wrap post">
      <div className="post-hero" style={{ "--h": p.hue } as CSSProperties}>
        <span className="tag">{p.cat}</span>
        <h1>{p.title}</h1>
        <small>By Staff Writer, {p.date}</small>
      </div>
      <div className="body">{[1, 2, 3].map((n) => <p key={n}>{p.excerpt}</p>)}</div>
      {more.length > 0 && (
        <>
          <h3>More in {p.cat}</h3>
          <div className="grid">{more.map((m) => <Card key={m.slug} p={m} />)}</div>
        </>
      )}
    </article>
  );
}
