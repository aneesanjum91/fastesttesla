"use client";
import { useEffect, useState } from "react";

export default function ToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const f = () => setShow(window.scrollY > 500);
    f();
    window.addEventListener("scroll", f);
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <button className={show ? "totop show" : "totop"} aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>▲</button>
  );
}
