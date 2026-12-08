"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react";

/**
 * How the video is served:
 * - `loop`: starts by itself and plays round and round;
 * - `once`: starts by itself, plays once and rests on the poster's frame;
 * - `none`: shows the poster frame until the visitor presses play, then
 *   plays once and rests.
 * Play on a resting video starts it over. With reduced motion it never
 * starts by itself and rests at once, whatever the mode.
 */
export type VideoPlayback = "loop" | "once" | "none";

const POSTER = "/videos/fencing-poster.jpg";
// The second the poster was taken from; keep in sync if either changes.
const REST_TIME = 7;

export default function WelcomeVideo({
  playback,
}: {
  playback: VideoPlayback;
}) {
  const t = useTranslations("Video");
  const ref = useRef<HTMLVideoElement>(null);
  // Stopped on the poster frame: the next play starts from the beginning.
  const resting = useRef(playback === "none");
  const [paused, setPaused] = useState(playback === "none");

  function rest(video: HTMLVideoElement) {
    video.pause();
    video.currentTime = REST_TIME;
    resting.current = true;
  }

  useEffect(() => {
    if (
      ref.current &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      rest(ref.current);
    }
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) return;

    if (video.paused) {
      if (resting.current) {
        resting.current = false;
        video.currentTime = 0;
      }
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
        poster={POSTER}
        autoPlay={playback !== "none"}
        loop={playback === "loop"}
        muted
        playsInline
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onEnded={(e) => rest(e.currentTarget)}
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
