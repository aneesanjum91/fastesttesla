"use client";
import { useEffect, useState } from "react";

// Endless forward-sliding index. `i` can reach `n` (a trailing copy of slide 0), then jumps back to 0 without animating.
export function useLoop(n: number, ms: number) {
  const [i, setI] = useState(0);
  const [anim, setAnim] = useState(true);
  const a = i % n;

  useEffect(() => {
    const t = setInterval(() => setI((v) => v + 1), ms);
    return () => clearInterval(t);
  }, [a, ms]);

  useEffect(() => {
    if (i < n) return;
    const t = setTimeout(() => { setAnim(false); setI(0); }, 750);
    return () => clearTimeout(t);
  }, [i, n]);

  useEffect(() => {
    if (anim) return;
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setAnim(true)));
    return () => cancelAnimationFrame(r);
  }, [anim]);

  return { i, a, anim, go: setI };
}
