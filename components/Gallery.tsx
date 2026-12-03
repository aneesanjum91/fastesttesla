"use client";
import { useState } from "react";

export type GalleryItem = { src: string; alt: string };

// Big picture with prev/next arrows and a strip of thumbnails under it.
export default function Gallery({ items }: { items: GalleryItem[] }) {
  const [i, setI] = useState(0);
  const n = items.length;
  const go = (k: number) => setI((k + n) % n);
  return (
    <div className="gal">
      <div className="gal-stage">
        {items.map((g, k) => (
          <img key={g.src} src={g.src} alt={g.alt} className={k === i ? "on" : ""} />
        ))}
        <button className="gal-arr prev" aria-label="Previous picture" onClick={() => go(i - 1)}>&lsaquo;</button>
        <button className="gal-arr next" aria-label="Next picture" onClick={() => go(i + 1)}>&rsaquo;</button>
      </div>
      <div className="gal-strip">
        {items.map((g, k) => (
          <button
            key={g.src}
            className={k === i ? "on" : ""}
            style={{ backgroundImage: `url(${g.src})` }}
            aria-label={`Show picture ${k + 1}`}
            onClick={() => go(k)}
          />
        ))}
      </div>
    </div>
  );
}
