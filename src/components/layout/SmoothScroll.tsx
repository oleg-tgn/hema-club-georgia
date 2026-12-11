"use client";

import { useEffect } from "react";

// Turns on smooth scrolling for in-page anchors (menu sections, post
// contents) at the visitor's first press of a mouse, finger or key. With
// `scroll-behavior: smooth` set from the start, the browser's own scroll
// restore on reload runs smoothly too: the page visibly glides to where it
// was, or jerks down and back. That restore can go on while late fonts and
// pictures load, so no moment after load is safe; but it never needs a
// press, and following a link always starts with one. The attribute also
// tells Next.js to switch smoothness off while it moves to the top of a
// newly opened page (globals.css).
const EVENTS = ["pointerdown", "keydown"] as const;

export default function SmoothScroll() {
  useEffect(() => {
    const enable = () => {
      document.documentElement.dataset.scrollBehavior = "smooth";
      stop();
    };
    const stop = () => {
      for (const type of EVENTS)
        window.removeEventListener(type, enable, { capture: true });
    };

    for (const type of EVENTS)
      window.addEventListener(type, enable, { capture: true });
    return stop;
  }, []);

  return null;
}
