"use client";
import { useEffect, useRef, type ReactNode } from "react";

// Right-hand panel that scrolls normally until its bottom edge reaches the bottom of the window,
// then stays pinned there until the left column ends (then it scrolls away with the page).
// The pin offset depends on the panel's height, so it's measured and set from JS.
export default function StickyAside({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const HEADER = 72 + 16; // sticky header + a little air
    const set = () => {
      const pin = window.innerHeight - el.offsetHeight; // negative when the panel is taller than the window
      el.style.top = `${Math.min(HEADER, pin)}px`;
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    window.addEventListener("resize", set);
    return () => { ro.disconnect(); window.removeEventListener("resize", set); };
  }, []);
  return <aside ref={ref} className="sticky-aside">{children}</aside>;
}
