"use client";

import { InfoIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal, preconnect } from "react-dom";
import type {
  ExpressionSpecification,
  Marker,
  Map as MapLibreMap,
  StyleSpecification,
} from "maplibre-gl";
import { useTranslations } from "next-intl";
import "maplibre-gl/dist/maplibre-gl.css";
import "./PlaceMap.css";
// Built into /_next/static under a hashed name, so cached for good.
import pinSvg from "./pin.svg";
// The map as drawn, shown until the live one is: screenshots of this map in
// its largest box, 576 × 384, at double density. Taken again by hand after
// the map's look or the club's place changes.
import snapshotEn from "./snapshots/en.webp";
import snapshotKa from "./snapshots/ka.webp";
import snapshotRu from "./snapshots/ru.webp";

const snapshots: Record<string, { src: string }> = {
  en: snapshotEn,
  ka: snapshotKa,
  ru: snapshotRu,
};

// Made once per visit and kept here when the home page unmounts, so coming
// back puts the same map back without loading or drawing it again.
let kept: {
  locale: string;
  node: HTMLDivElement;
  map: MapLibreMap;
  marker: Marker;
  ready: Promise<void>;
} | null = null;
let creating: Promise<void> | null = null;

/**
 * A place on an OpenStreetMap map (MapLibre + OpenFreeMap tiles), marked
 * with the club's pin. The marker opens the place on Google Maps, for
 * reviews, directions and taxis. If the map can't load, Google's free embed
 * iframe stands in.
 */
export default function PlaceMap({
  position,
  embedSrc,
  title,
  placeHref,
  locale,
}: {
  // Where the pin's centre stands.
  position: { lat: number; lng: number };
  // Google's "Embed a map" src: the fallback if the map can't load.
  embedSrc: string;
  title: string;
  // Opened from the marker: the place on Google Maps.
  placeHref?: string | null;
  locale: string;
}) {
  // Opened while the page's HTML is still read, so the tiles come sooner.
  preconnect("https://tiles.openfreemap.org", { crossOrigin: "anonymous" });
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);

  if (failed) {
    return (
      <iframe
        title={title}
        src={embedSrc}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="block h-full w-full border-0 mix-blend-multiply contrast-90 grayscale sepia-[.1]"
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
  const pinRef = useRef<HTMLImageElement>(null);
  const t = useTranslations("Map");
  const [ready, setReady] = useState(false);
  // MapLibre's zoom buttons and data credit's button, to put the site's
  // icons in.
  const [slots, setSlots] = useState<{
    zoomIn: Element;
    zoomOut: Element;
    info: Element;
  } | null>(null);
  const { lat, lng } = position;

  // The pin over the picture stands where MapLibre will put the marker:
  // the map's centre, half its whole-pixel size (clientWidth, clientHeight),
  // unrounded, as the marker has subpixelPositioning. The server's HTML
  // centres it in CSS, the same on wide screens, where the box is 576 × 384;
  // on phones the box's height is fractional, and this puts it right before
  // the page is first drawn.
  useLayoutEffect(() => {
    const pin = pinRef.current;
    const box = ref.current;
    if (!pin || !box) return;
    const x = box.clientWidth / 2;
    const y = box.clientHeight / 2;
    // As .maplibregl-marker and the marker's own style, so the browser
    // draws the two alike.
    pin.style.left = "0";
    pin.style.top = "0";
    pin.style.translate = "none";
    pin.style.willChange = "transform";
    pin.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
  }, []);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    let cancelled = false;

    // Labels and MapLibre's own text are set when the map is made, so a
    // map kept from a visit in another language is made again.
    if (kept && kept.locale !== locale) {
      kept.map.remove();
      kept.node.remove();
      kept = null;
      creating = null;
    }

    function attach() {
      if (!kept || cancelled || kept.locale !== locale) return;
      container!.appendChild(kept.node);
      kept.map.resize();
      const at = kept.marker.getLngLat();
      if (at.lat !== lat || at.lng !== lng) {
        kept.marker.setLngLat([lng, lat]);
        kept.map.setCenter([lng, lat]);
      }
      const { node } = kept;
      kept.ready.then(
        () => {
          if (cancelled) return;
          setReady(true);
          const zoomIn = node.querySelector(
            ".maplibregl-ctrl-zoom-in .maplibregl-ctrl-icon",
          );
          const zoomOut = node.querySelector(
            ".maplibregl-ctrl-zoom-out .maplibregl-ctrl-icon",
          );
          const info = node.querySelector(".maplibregl-ctrl-attrib-button");
          if (zoomIn && zoomOut && info) setSlots({ zoomIn, zoomOut, info });
        },
        () => !cancelled && onFail(),
      );
    }

    // Made as soon as the page is up, not when scrolled to: on big screens
    // the map is in sight from the start, and the sooner it is drawn the
    // less the empty box shows.
    if (kept) attach();
    else
      create(container, { lat, lng }, title, placeHref, locale, {
        "NavigationControl.ZoomIn": t("zoomIn"),
        "NavigationControl.ZoomOut": t("zoomOut"),
        "CooperativeGesturesHandler.WindowsHelpText": t("ctrlScrollToZoom"),
        "CooperativeGesturesHandler.MacHelpText": t("cmdScrollToZoom"),
        "CooperativeGesturesHandler.MobileHelpText": t("twoFingersToMove"),
      }).then(attach, () => !cancelled && onFail());

    return () => {
      cancelled = true;
      kept?.node.remove();
    };
  }, [lat, lng, title, placeHref, locale, onFail, t]);

  // Like the link on Google's own embed: reviews, directions and taxis are
  // a tap away, in the app on a phone.
  return (
    <>
      <div
        ref={ref}
        aria-label={title}
        // Until the map is drawn, it is hidden (see PlaceMap.css) and its
        // box shows the map's own ground (map-style.json's background) under
        // the picture below, so it doesn't flash in.
        data-loading={ready ? undefined : ""}
        className="place-map h-full w-full bg-[#e9e3d4]"
      />
      {!ready && snapshots[locale] && (
        <>
          {/* A picture of the map, without the pin, taken in its largest
              box (576 × 384) at double density and kept to that size: a
              smaller box shows it cut down around the centre, as the live
              map would be, so the swap doesn't show. Placed without a
              transform, so the browser puts it on whole pixels as it does
              the map. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={snapshots[locale].src}
            alt=""
            width={576}
            height={384}
            className="pointer-events-none absolute top-[calc(50%-192px)] left-[calc(50%-288px)] h-96 w-144 max-w-none"
          />
          {/* The pin itself, drawn by the browser at the screen's density
              as the live marker is: in the picture, scaled, its fine mesh
              shimmered on screens at 125% or 150%. Placed as MapLibre
              places the marker (see useLayoutEffect above). */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={pinRef}
            src={pinSvg.src}
            alt=""
            width={pinSvg.width}
            height={pinSvg.height}
            className="pointer-events-none absolute top-1/2 left-1/2 max-w-none -translate-1/2"
          />
        </>
      )}
      {slots && (
        <>
          {createPortal(
            <PlusIcon size={16} className="text-night" />,
            slots.zoomIn,
          )}
          {createPortal(
            <MinusIcon size={16} className="text-night" />,
            slots.zoomOut,
          )}
          {createPortal(
            <InfoIcon size={20} className="text-night" />,
            slots.info,
          )}
        </>
      )}
      {placeHref && ready && (
        <a
          href={placeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-paper-100 border-night/15 text-night absolute top-2.5 left-2.5 z-10 rounded-md border px-2.5 py-1.5 font-sans text-sm hover:bg-[color-mix(in_oklab,var(--color-paper-100),var(--color-night)_5%)] focus-visible:bg-[color-mix(in_oklab,var(--color-paper-100),var(--color-night)_5%)]"
        >
          {t("openInGoogleMaps")}
        </a>
      )}
    </>
  );
}

function create(
  container: HTMLDivElement,
  point: { lat: number; lng: number },
  title: string,
  placeHref: string | null | undefined,
  locale: string,
  // MapLibre's own interface text, in the page's language.
  uiText: Record<string, string>,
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
      zoom: 13,
      // Drawn at least at double density, then scaled down on plain
      // screens, like the picture shown until it is ready: the two match,
      // and lines and labels come out as smooth as on a sharp screen.
      pixelRatio: Math.max(devicePixelRatio, 2),
      attributionControl: { compact: true },
      locale: uiText,
      // As on Google Maps: the wheel scrolls the page and Ctrl/⌘ + wheel
      // zooms; on phones one finger scrolls the page and two move the map.
      cooperativeGestures: true,
      // A flat map, north up, as on Google Maps: no rotating or tilting by
      // Ctrl + drag, right-button drag, two fingers or the keyboard, and no
      // Shift + drag box zoom.
      dragRotate: false,
      touchPitch: false,
      pitchWithRotate: false,
      maxPitch: 0,
      boxZoom: false,
    });
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();

    // A set density stays as it was when the map was made, so it is set
    // again when the screen's changes: on browser zoom, or when the window
    // moves to a sharper screen.
    let density: MediaQueryList | undefined;
    const followDensity = () => {
      map.setPixelRatio(Math.max(devicePixelRatio, 2));
      watchDensity();
    };
    const watchDensity = () => {
      density?.removeEventListener("change", followDensity);
      density = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
      density.addEventListener("change", followDensity);
    };
    watchDensity();
    map.once("remove", () =>
      density?.removeEventListener("change", followDensity),
    );

    // MapLibre keeps Ctrl + drag for rotating and won't pan with Ctrl held,
    // so with rotation off that drag did nothing. Google Maps pans: hand
    // MapLibre the same press without Ctrl (it checks keys only on press).
    node.addEventListener(
      "mousedown",
      (event) => {
        if (!event.isTrusted || !event.ctrlKey || event.button !== 0) return;
        event.stopImmediatePropagation();
        event.target?.dispatchEvent(
          new MouseEvent("mousedown", {
            bubbles: true,
            cancelable: true,
            view: window,
            clientX: event.clientX,
            clientY: event.clientY,
            screenX: event.screenX,
            screenY: event.screenY,
            button: event.button,
            buttons: event.buttons,
            shiftKey: event.shiftKey,
            altKey: event.altKey,
            metaKey: event.metaKey,
          }),
        );
      },
      { capture: true },
    );
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right",
    );

    // The club's own mark, its centre on the place.
    const pin = document.createElement("img");
    pin.src = pinSvg.src;
    pin.width = pinSvg.width;
    pin.height = pinSvg.height;
    pin.alt = "";
    pin.draggable = false;
    pin.title = title;
    // Never rounded, so it stands exactly where the pin shown over the
    // picture did (MapLibre rounds only after some moves).
    const marker = new maplibregl.Marker({
      element: pin,
      anchor: "center",
      subpixelPositioning: true,
    })
      .setLngLat([point.lng, point.lat])
      .addTo(map);
    if (placeHref) {
      pin.style.cursor = "pointer";
      pin.addEventListener("click", () => window.open(placeHref, "_blank"));
    }

    // The data credit opens expanded; start with only its "i" button, the
    // full text a click away (MapLibre won't reopen it by itself).
    map.once("load", () => {
      node
        .querySelector(".maplibregl-ctrl-attrib")
        ?.classList.remove("maplibregl-compact-show");
    });

    const ready = new Promise<void>((resolve, reject) => {
      map.once("load", () => map.once("idle", () => resolve()));
      map.once("error", (event) => {
        if (!map.loaded()) reject(event.error);
      });
    });
    kept = { locale, node, map, marker, ready };
  })();
  creating.catch(() => {
    creating = null;
  });
  return creating;
}

// The map's look: OpenFreeMap's "positron" recoloured in the page's warm
// paper, with a touch of sepia so the paper buttons stand out on it — light
// streets between slightly darker blocks, beige buildings, muted water and
// parks — trimmed to what a city map needs, with metro stations added.
// Edit it as plain JSON or in Maputnik.
async function loadStyle(locale: string): Promise<StyleSpecification> {
  const { default: json } = await import("./map-style.json");
  const style = structuredClone(json) as unknown as StyleSpecification;
  // The site's Manrope (with Noto Sans Georgian), made into map glyphs
  // and served from public/map-fonts. MapLibre wants an absolute URL.
  style.glyphs = location.origin + style.glyphs;
  style.layers = style.layers.map((layer) => {
    if (layer.type !== "symbol") return layer;
    const field = layer.layout?.["text-field"];
    if (!field || !JSON.stringify(field).includes("name")) return layer;
    return {
      ...layer,
      layout: { ...layer.layout, "text-field": labelName(layer.id, locale) },
    };
  });
  return style;
}

// Labels in the page's language where OpenStreetMap has it, else the Latin
// name, else the local one. Russian metro names in OpenStreetMap are partly
// transliterated from Georgian ("Тависуплебис моедани"), so outside the
// Georgian page stations go by their English names, as on Google Maps.
function labelName(layerId: string, locale: string): ExpressionSpecification {
  const language = layerId === "metro_name" && locale !== "ka" ? "en" : locale;
  return [
    "coalesce",
    ["get", `name:${language}`],
    ["get", "name:latin"],
    ["get", "name"],
  ];
}
