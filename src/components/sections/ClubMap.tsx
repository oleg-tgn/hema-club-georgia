"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  Marker,
  Map as MapLibreMap,
  StyleSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// OpenFreeMap: OpenStreetMap vector tiles, free, no key, no limits.
const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

// Made once per visit and kept here when the home page unmounts, so coming
// back puts the same map back without loading or drawing it again.
let kept: {
  node: HTMLDivElement;
  map: MapLibreMap;
  marker: Marker;
  ready: Promise<void>;
} | null = null;
let creating: Promise<void> | null = null;

/**
 * The club on an OpenStreetMap map (MapLibre + OpenFreeMap tiles). Made only
 * when it nears the screen. The marker opens the place on Google Maps, for
 * reviews, directions and taxis. If the map can't load, Google's free embed
 * iframe stands in.
 */
export default function ClubMap({
  embedSrc,
  title,
  placeHref,
  locale,
}: {
  // Google's "Embed a map" src: where the point comes from, and the fallback.
  embedSrc: string;
  title: string;
  // Opened from the marker: the place on Google Maps.
  placeHref?: string | null;
  locale: string;
}) {
  const position = embedPosition(embedSrc);
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);

  if (!position || failed) {
    return (
      <iframe
        title={title}
        src={embedSrc}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="block h-full w-full border-0"
      />
    );
  }

  return (
    <OsmMap
      position={position}
      title={title}
      placeHref={placeHref}
      locale={locale}
      onFail={onFail}
    />
  );
}

function OsmMap({
  position,
  title,
  placeHref,
  locale,
  onFail,
}: {
  position: { lat: number; lng: number };
  title: string;
  placeHref?: string | null;
  locale: string;
  onFail: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const { lat, lng } = position;

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    let cancelled = false;

    function attach() {
      if (!kept || cancelled) return;
      container!.appendChild(kept.node);
      kept.map.resize();
      const at = kept.marker.getLngLat();
      if (at.lat !== lat || at.lng !== lng) {
        kept.marker.setLngLat([lng, lat]);
        kept.map.setCenter([lng, lat]);
      }
      kept.ready.then(
        () => !cancelled && setReady(true),
        () => !cancelled && onFail(),
      );
    }

    let observer: IntersectionObserver | undefined;
    if (kept) {
      attach();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          create(container, { lat, lng }, title, placeHref, locale).then(
            attach,
            () => !cancelled && onFail(),
          );
        },
        { rootMargin: "400px" },
      );
      observer.observe(container);
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      kept?.node.remove();
    };
  }, [lat, lng, title, placeHref, locale, onFail]);

  return (
    <div
      ref={ref}
      aria-label={title}
      className={ready ? "h-full w-full" : "invisible h-full w-full"}
    />
  );
}

function create(
  container: HTMLDivElement,
  point: { lat: number; lng: number },
  title: string,
  placeHref: string | null | undefined,
  locale: string,
) {
  creating ??= (async () => {
    const [{ default: maplibregl }, style] = await Promise.all([
      import("maplibre-gl"),
      loadStyle(locale),
    ]);

    // MapLibre measures its node on creation, so it is made inside the
    // page's box and only then kept for later visits.
    const node = document.createElement("div");
    node.style.width = "100%";
    node.style.height = "100%";
    container.appendChild(node);

    const map = new maplibregl.Map({
      container: node,
      style,
      center: [point.lng, point.lat],
      zoom: 15,
      attributionControl: { compact: true },
      // One finger scrolls the page on phones; two move the map.
      cooperativeGestures: true,
    });
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right",
    );

    const marker = new maplibregl.Marker({ color: "#1f1a17" })
      .setLngLat([point.lng, point.lat])
      .addTo(map);
    const pin = marker.getElement();
    pin.title = title;
    if (placeHref) {
      pin.style.cursor = "pointer";
      pin.addEventListener("click", () => window.open(placeHref, "_blank"));
    }

    const ready = new Promise<void>((resolve, reject) => {
      map.once("load", () => map.once("idle", () => resolve()));
      map.once("error", (event) => {
        if (!map.loaded()) reject(event.error);
      });
    });
    kept = { node, map, marker, ready };
  })();
  creating.catch(() => {
    creating = null;
  });
  return creating;
}

// Road number shields mean nothing in a city map, and their filters compare
// a number most roads lack, which fills the console with warnings.
const DROPPED_LAYERS = /shield/;

// OpenFreeMap's style, trimmed and with labels in the page's language: the
// style labels in Latin plus the local script; show the page's language
// where OpenStreetMap has it, else the Latin name, else the local one.
async function loadStyle(locale: string): Promise<StyleSpecification> {
  const response = await fetch(STYLE_URL);
  if (!response.ok) throw new Error(`Map style: ${response.status}`);
  const style: StyleSpecification = await response.json();

  style.layers = style.layers
    .filter((layer) => !DROPPED_LAYERS.test(layer.id))
    .map((layer) => {
      if (layer.type !== "symbol") return layer;
      const field = layer.layout?.["text-field"];
      if (!field || !JSON.stringify(field).includes("name")) return layer;
      return {
        ...layer,
        layout: {
          ...layer.layout,
          "text-field": [
            "coalesce",
            ["get", `name:${locale}`],
            ["get", "name:latin"],
            ["get", "name"],
          ],
        },
      };
    });
  return style;
}

// The embed src carries the map's centre — the place — as `!2d<lng>!3d<lat>`.
function embedPosition(src: string) {
  const match = src.match(/!2d(-?[\d.]+)!3d(-?[\d.]+)/);
  if (!match) return null;
  return { lng: Number(match[1]), lat: Number(match[2]) };
}
