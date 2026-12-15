"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Image, { getImageProps } from "next/image";
import { MasonryPhotoAlbum } from "react-photo-album";
import SSR from "react-photo-album/ssr";
import "react-photo-album/masonry.css";
import Lightbox, { type SlideImage } from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/plugins/counter.css";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  XIcon,
} from "@phosphor-icons/react";

export type GalleryImage = {
  id: string;
  url: string;
  width: number;
  height: number;
  caption: string;
};

// Screen-sized variants from Next's optimizer, plus the original last so
// zoom reaches full detail.
function toSlide({ url, width, height, caption }: GalleryImage): SlideImage {
  const { props } = getImageProps({
    src: url,
    width,
    height,
    alt: caption,
    sizes: "100vw",
  });

  const optimized = (props.srcSet ?? "")
    .split(", ")
    .map((entry) => {
      const [src, descriptor] = entry.split(" ");
      const w = parseInt(descriptor, 10);
      return { src, width: w, height: Math.round((height * w) / width) };
    })
    .filter((source) => source.src && source.width < width);

  return {
    src: url,
    width,
    height,
    alt: caption,
    description: caption || undefined,
    srcSet: [...optimized, { src: url, width, height }],
  };
}

// Container widths, not viewport: Tailwind's sm and xl minus Container's
// padding (640 - 2*20, 1280 - 2*40). Four columns only at full width.
const BREAKPOINTS = [600, 1200] as const;

// Album width per viewport. Keep in sync with Container's max-w/padding.
const ALBUM_SIZES = {
  size: "calc(100vw - 32px)",
  sizes: [
    { viewport: "(min-width: 1280px)", size: "1200px" },
    { viewport: "(min-width: 768px)", size: "calc(100vw - 80px)" },
    { viewport: "(min-width: 640px)", size: "calc(100vw - 40px)" },
  ],
};

export default function PhotoGallery({
  photos,
  title,
}: {
  photos: GalleryImage[];
  title: string;
}) {
  const t = useTranslations("Gallery");
  const [index, setIndex] = useState(-1);

  return (
    <>
      {/* Masonry, not CSS columns: order reads across rows. SSR renders every
          breakpoint and container queries pick one, so no hydration jump. */}
      <SSR breakpoints={BREAKPOINTS}>
        <MasonryPhotoAlbum
          photos={photos.map((photo, i) => ({
            ...photo,
            key: photo.id,
            src: photo.url,
            alt: photo.caption,
            label: t("openPhoto", { index: i + 1 }),
          }))}
          columns={(width) =>
            width < BREAKPOINTS[0] ? 2 : width < BREAKPOINTS[1] ? 3 : 4
          }
          spacing={(width) => (width < BREAKPOINTS[0] ? 8 : 12)}
          sizes={ALBUM_SIZES}
          onClick={({ index }) => setIndex(index)}
          componentsProps={{
            button: {
              // `!` because the library's unlayered `cursor: pointer` beats
              // Tailwind's layered utilities
              className:
                "group block w-full cursor-zoom-in! overflow-hidden rounded-md",
            },
          }}
          render={{
            // The first row is the LCP. Keep it lazy anyway: SSR renders a
            // hidden copy per breakpoint, and eager would fetch all of them.
            image: ({ alt, title, sizes }, { photo, index }) => (
              <Image
                src={photo.url}
                alt={alt ?? ""}
                title={title}
                width={photo.width}
                height={photo.height}
                sizes={sizes}
                fetchPriority={index < 4 ? "high" : undefined}
                className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ),
          }}
        />
      </SSR>

      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        carousel={{ finite: true }}
        slides={photos.map(toSlide)}
        plugins={[Captions, Counter, Zoom]}
        zoom={{ maxZoomPixelRatio: 2, scrollToZoom: true }}
        captions={{ descriptionTextAlign: "center" }}
        controller={{ closeOnBackdropClick: true }}
        // Button styles: .gallery-lightbox in globals.css
        className="gallery-lightbox"
        render={{
          iconPrev: () => <ArrowLeftIcon size={24} />,
          iconNext: () => <ArrowRightIcon size={24} />,
          iconClose: () => <XIcon size={24} />,
          iconZoomIn: () => <MagnifyingGlassPlusIcon size={24} />,
          iconZoomOut: () => <MagnifyingGlassMinusIcon size={24} />,
        }}
        labels={{
          Lightbox: title,
          "Photo gallery": title,
          Previous: t("previous"),
          Next: t("next"),
          Close: t("close"),
          "Zoom in": t("zoomIn"),
          "Zoom out": t("zoomOut"),
        }}
      />
    </>
  );
}
