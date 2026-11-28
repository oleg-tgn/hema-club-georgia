import type { Locale } from "@/i18n/routing";
import type { Media } from "@/payload-types";
import { getLocale, getTranslations } from "next-intl/server";
import config from "@payload-config";
import { getPayload } from "payload";
import Heading from "../ui/Heading";
import PhotoGallery, { type GalleryImage } from "../ui/PhotoGallery";

export default async function Gallery() {
  const locale = await getLocale();
  const t = await getTranslations("Gallery");
  const payload = await getPayload({ config });

  const gallery = await payload.findGlobal({
    slug: "gallery-section",
    depth: 1,
    locale: locale as Locale,
  });

  const photos: GalleryImage[] = (gallery.photos ?? [])
    .filter(
      (photo): photo is Media & { url: string } =>
        typeof photo === "object" && Boolean(photo.url),
    )
    .map((photo) => ({
      id: photo.id,
      url: photo.url,
      width: photo.width || 1280,
      height: photo.height || 720,
      caption: photo.alt || "",
    }));

  if (photos.length === 0) {
    return null;
  }

  return (
    <>
      <Heading as="h1" className="mb-5 text-center md:mb-10">
        {t("title")}
      </Heading>

      <PhotoGallery photos={photos} title={t("title")} />
    </>
  );
}
