"use client";
import { useState } from "react";

// Email field with validation. There is no mail service behind it yet: on success it only
// shows a confirmation. Wire `onSubmit` to your provider's endpoint when you have one.
export default function NewsletterForm({ className = "nlf", button = "Subscribe" }: { className?: string; button?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "bad" | "ok">("idle");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setState(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? "ok" : "bad");
  };

  if (state === "ok") return <p className={`${className} nf-ok`} role="status">Thanks! Check your inbox to confirm your subscription.</p>;
  return (
    <form className={className} onSubmit={onSubmit} noValidate>
      <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }}
        placeholder="you@example.com" aria-label="Email address" aria-invalid={state === "bad"} />
      <button type="submit" className="btn">{button}</button>
      {state === "bad" && <span className="nf-err" role="alert">Please enter a valid email address.</span>}
    </form>
  );
}
