import Link from "next/link";
import { bg } from "./bg";
import type { Post } from "@/data/posts";

export default function VideosBlock({ posts, lead }: { posts: Post[]; lead?: Post[] }) {
  const list = lead ?? posts
    .filter((p) => p.video)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 5);
  if (list.length < 5) return null;
  return (
    <section id="videos" className="vids">
      <div className="wrap">
        <div className="vh"><h3>Videos</h3></div>
        <div className="vgrid">
          {list.map((p, k) => (
            <article className="vc" key={p.slug}>
              <Link href={`/post/${p.slug}`} className="vlink" style={bg(p)} aria-label={p.title} />
              {k > 0 && p.video && <i className="vplay" aria-hidden="true" />}
              <div className="vcopy">
                {k === 0 ? (
                  <div className="vtop">
                    <span className="stag">{p.sub ?? p.cat}</span>
                    <span className="nmeta">By <b>{p.author ?? "Staff Writer"}</b> - {p.date}</span>
                  </div>
                ) : (
                  <div className="nmeta"><b>{p.sub ?? p.cat}</b> - {p.date}</div>
                )}
                <h4><Link href={`/post/${p.slug}`}>{p.title}</Link></h4>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
