import Hero from "@/components/Hero";
import { ReviewBlock, RacingBlock } from "@/components/Blocks";
import Sidebar from "@/components/Sidebar";
import Feed from "@/components/Feed";
import NewsBlock from "@/components/NewsBlock";
import VideosBlock from "@/components/VideosBlock";
import { posts, heroPosts, bigPost, trioPosts, laShow, mercedesInterior, trendingMore, newsLead, videoLead, reviewLead, feedLead, feedPage2, feedPage3, feedPage4, feedPage5, racingLead, popularLead, newsTabs, racingTabs, reviewFiller, featSlides } from "@/data/posts";
import Link from "next/link";
import FeatureSlider from "@/components/FeatureSlider";
import { bg } from "@/components/bg";
import StickyAside from "@/components/StickyAside";
import AdSlot from "@/components/AdSlot";

export default function Home() {
  const reviews = posts.filter((p) => p.score);
  const racing = posts.filter((p) => p.cat === "Racing");
  const feat = bigPost;
  const trio = trioPosts;
  const trending = [laShow, mercedesInterior, ...trendingMore];
  return (
    <>
      <Hero posts={heroPosts} />
      <div className="wrap main m1">
        <AdSlot id="left-skyscraper" variant="side" src="/images/ad-mag2car.jpg" alt="Mag2Car - Find your car today! Get the best price now!" />
        <div className="mcol">
          <article className="big" style={bg(feat)}>
            <div className="big-copy">
              <span className="htag">{feat.cat}</span>
              <div className="hmeta">By <b>{feat.author}</b> - {feat.date}</div>
              <h2><Link href={`/post/${feat.slug}`}>{feat.title}</Link></h2>
            </div>
          </article>
          <div className="trio">
            {trio.map((p) => (
              <article key={p.slug}>
                <Link href={`/post/${p.slug}`} className="thumb" style={bg(p)} aria-label={p.title} />
                <small><b>{p.cat}</b> - {p.date}</small>
                <h4><Link href={`/post/${p.slug}`}>{p.title}</Link></h4>
              </article>
            ))}
          </div>
          <NewsBlock id="news" title="Auto News" posts={posts} lead={newsLead} tabData={newsTabs} />
        </div>
        <StickyAside>
          <FeatureSlider posts={featSlides} />
          <div className="trend">
            <h3><span>Trending</span></h3>
            <ol>
              {trending.map((p, k) => (
                <li key={p.slug}>
                  <span className="num">{k + 1}</span>
                  <div><small><b>{p.cat}</b> - {p.date}</small><Link href={`/post/${p.slug}`}>{p.title}</Link></div>
                </li>
              ))}
            </ol>
          </div>
        </StickyAside>
      </div>
      <VideosBlock posts={posts} lead={videoLead} />
      <div className="wrap main m2">
        <div className="mcol">
          <ReviewBlock title="Review" posts={reviewLead} tabs={["Audi", "BMW", "Ferrari", "Ford"]} more={["Honda", "Lamborghini", "Mercedes"]} filler={reviewFiller} />
          <AdSlot id="between-review-racing" variant="wide" src="/images/ad-magwp-wide.jpg" alt="MagWP - Stunning Magazines, Blogs and Newspapers theme" />
          <RacingBlock posts={racingLead} tabs={["F1", "NASCAR", "Rallying"]} tabData={racingTabs} />
          <Feed posts={posts} lead={feedLead} page2={feedPage2} page3={feedPage3} page4={feedPage4} page5={feedPage5} />
        </div>
        <StickyAside><Sidebar posts={popularLead} /></StickyAside>
      </div>
    </>
  );
}
