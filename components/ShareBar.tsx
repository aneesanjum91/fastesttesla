"use client";
import { useState } from "react";

// Real share actions. The page address is read when a button is clicked.
const NETS: [string, string, (u: string, t: string) => string][] = [
  ["f", "Facebook", (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}`],
  ["X", "X", (u, t) => `https://twitter.com/intent/tweet?url=${u}&text=${t}`],
  ["t", "Tumblr", (u, t) => `https://www.tumblr.com/widgets/share/tool?canonicalUrl=${u}&title=${t}`],
  ["in", "LinkedIn", (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
];

export default function ShareBar({ className }: { className: string }) {
  const [msg, setMsg] = useState("");
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2000); };

  const open = (make: (u: string, t: string) => string) => {
    const u = encodeURIComponent(window.location.href);
    const t = encodeURIComponent(document.title);
    window.open(make(u, t), "_blank", "noopener,noreferrer,width=640,height=520");
  };

  const more = async () => {
    const data = { title: document.title, url: window.location.href };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(data.url);
      flash("Link copied");
    } catch { /* share sheet dismissed */ }
  };

  return (
    <div className={className} aria-label="Share">
      {NETS.map(([g, l, make]) => (
        <button key={l} type="button" aria-label={`Share on ${l}`} onClick={() => open(make)}>{g}</button>
      ))}
      <button type="button" aria-label="More sharing options" onClick={more}>+</button>
      <span className="share-msg" role="status">{msg}</span>
    </div>
  );
}
