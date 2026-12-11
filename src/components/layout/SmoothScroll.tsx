"use client";

import { useEffect } from "react";

// Turns on smooth scrolling for in-page anchors (menu sections, post
// contents) only once the page has loaded. With `scroll-behavior: smooth`
// set from the start, the browser's own scroll restore on reload runs
// smoothly too: the page visibly glides to where it was, or jerks down and
// back. The attribute also tells Next.js to switch smoothness off while it
// moves to the top of a newly opened page (globals.css).
export default function SmoothScroll() {
  useEffect(() => {
    const html = document.documentElement;
    let frame = 0;
    const enable = () => {
      // One frame after load, past the browser's last restore step.
      frame = requestAnimationFrame(() => {
        html.dataset.scrollBehavior = "smooth";
      });
    };

    if (document.readyState === "complete") enable();
    else window.addEventListener("load", enable, { once: true });

    return () => {
      window.removeEventListener("load", enable);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
