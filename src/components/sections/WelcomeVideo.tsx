"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react";

// `poster` shows while the video loads, and stays when reduced motion is on.
export default function WelcomeVideo({ poster }: { poster?: string } = {}) {
  const t = useTranslations("Video");
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ref.current?.pause();
    }
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) return;

    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={paused ? t("playVideo") : t("pauseVideo")}
      aria-pressed={paused}
      className="group relative block h-full w-full cursor-pointer"
    >
      <video
        ref={ref}
        className="media-tone h-full w-full object-cover"
        src="/videos/fencing.webm"
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      />
      <span
        aria-hidden
        className="media-vignette pointer-events-none absolute inset-0"
      />
      <span
        className={`absolute top-1/2 left-1/2 flex size-10 -translate-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:size-12 ${
          paused ? "opacity-100" : "opacity-0"
        }`}
      >
        {paused ? (
          <PlayIcon weight="fill" className="size-4 md:size-5" aria-hidden />
        ) : (
          <PauseIcon weight="fill" className="size-4 md:size-5" aria-hidden />
        )}
      </span>
    </button>
  );
}
