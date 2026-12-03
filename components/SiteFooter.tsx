import Link from "next/link";
import { sq } from "./bg";
import NewsletterForm from "./NewsletterForm";
import { laShow, mercedesInterior, trendingMore } from "@/data/posts";

const links = [["All", "/"], ["Apps", "/"], ["Business", "/"], ["Resources", "/"], ["Hi-Tech", "/"], ["About Us", "/#about"]];
const cats: [string, number][] = [["Audi", 7], ["Auto News", 13], ["BMW", 7]];

export default function SiteFooter() {
  return (
    <footer className="sf">
      <div className="sf-top">
        <h3>Want more news like this?</h3>
        <p>Sign up to receive our weekly email newsletter and never miss an update!</p>
        <NewsletterForm className="sf-form" />
      </div>
      <div className="sf-photo">
      <div className="wrap sf-cols">
        <div id="about">
          <h5><span>About</span> us</h5>
          <p>Lommodo ligula eget dolor. Aenean massa.Cum sociis que penatibus et magnis dis parturient montes lorem, nascetur ridiculusmus. Donec quam felis, ultricies nec massa Cum sociis...</p>
          <div className="soc-c"><i>f</i><i>X</i><i>in</i><i>▶</i></div>
          <p><span className="acc">Fastest Tesla</span> | EV News &amp; Reviews. Prototype build.</p>
        </div>
        <div>
          <h5><span>Popular</span> post</h5>
          {[laShow, mercedesInterior, trendingMore[0]].map((p) => (
            <article className="nl" key={p.slug}>
              <Link href={`/post/${p.slug}`} className="thumb" style={sq(p)} aria-label={p.title} />
              <div>
                <div className="nmeta"><b>{p.cat}</b> - {p.date}</div>
                <h4><Link href={`/post/${p.slug}`}>{p.title}</Link></h4>
              </div>
            </article>
          ))}
        </div>
        <div>
          <h5><span>Useful</span> links</h5>
          <ul className="sf-links">{links.map(([l, h]) => <li key={l}><Link href={h}>{l}</Link></li>)}</ul>
        </div>
        <div>
          <h5><span>Popular</span> category</h5>
          <ul className="sf-cat">{cats.map(([c, n]) => <li key={c}><span>{c}</span><span>({n})</span></li>)}</ul>
        </div>
      </div>
      <div className="sf-bar wrap">
        <span className="logo">Fastest <span>Tesla</span></span>
        <nav><Link href="/#news">News</Link><Link href="/#reviews">Reviews</Link><Link href="/#racing">Racing</Link></nav>
      </div>
      </div>
    </footer>
  );
}
