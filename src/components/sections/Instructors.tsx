import type { Locale } from "@/i18n/routing";
import type { Instructor, Media, Weapon } from "@/payload-types";
import { getLocale, getTranslations } from "next-intl/server";
import config from "@payload-config";
import { getPayload } from "payload";
import Image from "next/image";
import ExternalIcon from "../icons/externalIcon";
import { RichText } from "@payloadcms/richtext-lexical/react";

/*
 * Type for this page only, matching dev: smaller headings with 1.15 leading
 * and body text that does not grow at xl. The global tokens stay as they are.
 */
const HEADING =
  "text-night font-serif leading-[1.15] font-[350] tracking-tight";
const H1_SIZE =
  "text-[1.625rem] sm:text-[1.875rem] lg:text-[2.25rem] xl:text-[2.5rem]";
const H3_SIZE = "text-[1.25rem] sm:text-[1.375rem]";
const BODY_TEXT =
  "text-night/85 font-text text-base/6.5 [&>*+*]:mt-3 [&_a]:text-gold-200 [&_a]:transition-colors [&_a:hover]:text-gold-100";

function ProfileLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-night hover:text-gold-200 flex items-center gap-2 transition-colors"
    >
      {children}
      <ExternalIcon className="h-4 w-4" />
    </a>
  );
}

export default async function Instructors() {
  const locale = await getLocale();
  const t = await getTranslations("Instructors");
  const payload = await getPayload({ config });

  const { docs: allInstructors } = await payload.find({
    collection: "instructors",
    depth: 1,
    limit: 50,
    locale: locale as Locale,
    sort: "order",
    where: {
      isActive: { equals: true },
    },
  });

  const instructors = allInstructors.filter(
    (instructor): instructor is Instructor & { photo: Media } =>
      typeof instructor.photo === "object" &&
      Boolean(instructor.photo.url || instructor.photo.sizes?.thumbnail?.url),
  );

  if (instructors.length === 0) {
    return null;
  }

  return (
    <div className="flex w-full flex-col items-center">
      <h1 className={`mb-8 text-center md:mb-12 ${HEADING} ${H1_SIZE}`}>
        {t("title")}
      </h1>

      <div className="flex w-full flex-col gap-16 xl:gap-20">
        {instructors.map((instructor) => {
          const photo = instructor.photo;
          const photoUrl = photo.url || photo.sizes?.thumbnail?.url;
          const weapons = (instructor.weapons ?? []).filter(
            (weapon): weapon is Weapon => typeof weapon === "object",
          );

          return (
            <article
              key={instructor.id}
              className="mx-auto flex w-full max-w-100 flex-col gap-6 sm:max-w-none sm:flex-row sm:justify-center sm:gap-8 md:gap-10 lg:gap-12"
            >
              <div className="relative aspect-square w-full shrink-0 self-start overflow-hidden rounded-md sm:w-40 md:w-56 lg:w-72">
                <Image
                  src={photoUrl!}
                  alt={instructor.name}
                  fill
                  sizes="(min-width: 1024px) 288px, (min-width: 768px) 224px, (min-width: 640px) 160px, min(400px, calc(100vw - 32px))"
                  className="object-cover"
                />
              </div>

              <div className="flex max-w-xl min-w-0 flex-1 flex-col">
                <h3 className={`${HEADING} ${H3_SIZE}`}>{instructor.name}</h3>
                {weapons.length > 0 && (
                  <p className="text-night/70 font-text mt-1 text-base/6.5 italic">
                    {weapons.map((weapon) => weapon.name).join(", ")}
                  </p>
                )}

                {instructor.description && (
                  <RichText
                    data={instructor.description}
                    className={`mt-3 ${BODY_TEXT}`}
                  />
                )}

                {(instructor.hemaRatingUrl || instructor.hemagonUrl) && (
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                    {instructor.hemaRatingUrl && (
                      <ProfileLink href={instructor.hemaRatingUrl}>
                        HEMA Ratings
                      </ProfileLink>
                    )}
                    {instructor.hemagonUrl && (
                      <ProfileLink href={instructor.hemagonUrl}>
                        Hemagon
                      </ProfileLink>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
