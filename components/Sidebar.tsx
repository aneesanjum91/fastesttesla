import Link from "next/link";
import { sq } from "./bg";
import PopularSlider from "./PopularSlider";
import AdSlot from "./AdSlot";
import type { Post } from "@/data/posts";

export default function Sidebar({ posts }: { posts: Post[] }) {
  const slides = posts.slice(0, 3);
  const rest = posts.slice(3);
  return (
    <>
      <div className="sbox">
        <h3><span>Keep in touch</span></h3>
        <a className="soc fb" href="#"><i className="si">f</i><span>Facebook</span><b>1928 Like</b></a>
        <a className="soc x" href="#"><i className="si">X</i><span>Twitter</span><b>1928 Follows</b></a>
        <a className="soc gp" href="#"><i className="si">G+</i><span>Google +</span><b>3678 Subscribes</b></a>
        <a className="soc yt" href="#"><i className="si">▶</i><span>YouTube</span><b>754 Subscribes</b></a>
      </div>
      <AdSlot id="sidebar-box" variant="box" src="/images/ad-magwp-box.jpg" alt="MagWP - Stunning Magazines, Blogs and Newspapers theme" />
      <div className="sbox">
        <h3><span>Popular posts</span></h3>
        <PopularSlider posts={slides} />
        {rest.map((p) => (
          <article className="nl" key={p.slug}>
            <Link href={`/post/${p.slug}`} className="thumb" style={sq(p)} aria-label={p.title} />
            <div>
              <div className="nmeta"><b>{p.sub ?? p.cat}</b> - {p.date}</div>
              <h4><Link href={`/post/${p.slug}`}>{p.title}</Link></h4>
            </div>
          </article>
        ))}
      </div>
      <div className="tweets">Tweets by thimpress</div>
    </>
  );
}
